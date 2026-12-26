import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { MIN_SESSION_DATE } from '../config/env.js';
import {
  Answer,
  Category,
  Punyarjak,
  Session,
  SiteSettings,
  Submission,
} from '../models/index.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
  bulkCreateAnswersSchema,
  createAnswerSchema,
  createCategorySchema,
  createPunyarjakSchema,
  createSessionSchema,
  updateAnswerSchema,
  updateCategorySchema,
  updatePunyarjakSchema,
  updateSessionSchema,
  updateSiteSettingsSchema,
  updateSubmissionSchema,
} from '../validators/schemas.js';
import {
  escapeRegex,
  isValidYouTubeVideoId,
  parseYouTubeVideoId,
  slugify,
} from '../utils/helpers.js';
import {
  serializeAnswer,
  serializeCategory,
  serializePunyarjak,
  serializeSession,
  serializeSiteSettings,
  serializeSubmission,
} from '../utils/serializers.js';

export const adminRouter = Router();

// All /api/v1/admin/* routes require valid HttpOnly Admin JWT cookie
adminRouter.use(requireAdmin);

// ============================================================================
// 1. DASHBOARD OVERVIEW
// ============================================================================
adminRouter.get('/dashboard', async (_req, res) => {
  const [
    totalSubmissions,
    pendingSubmissions,
    publishedAnswers,
    draftAnswers,
    totalSessions,
    recentSubmissions,
    recentAnswers,
  ] = await Promise.all([
    Submission.countDocuments(),
    Submission.countDocuments({ status: 'pending' }),
    Answer.countDocuments({ status: 'published' }),
    Answer.countDocuments({ status: 'draft' }),
    Session.countDocuments(),
    Submission.find().sort({ submittedAt: -1 }).limit(5).lean(),
    Answer.find().sort({ updatedAt: -1 }).limit(5).lean(),
  ]);

  res.json({
    kpis: {
      totalSubmissions,
      pendingSubmissions,
      publishedAnswers,
      draftAnswers,
      totalSessions,
    },
    recentSubmissions: recentSubmissions.map((s) => serializeSubmission(s)),
    recentAnswers: recentAnswers.map((a) => serializeAnswer(a)),
  });
});

// ============================================================================
// 2. SUBMISSIONS MANAGEMENT
// ============================================================================
const VALID_SUBMISSION_STATUSES = new Set([
  'pending',
  'reviewed',
  'shortlisted',
  'answered',
  'archived',
]);

adminRouter.get('/submissions', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const status =
    typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const categoryId =
    typeof req.query.categoryId === 'string' ? req.query.categoryId.trim() : '';
  const dateFrom =
    typeof req.query.dateFrom === 'string' ? req.query.dateFrom.trim() : '';
  const dateTo =
    typeof req.query.dateTo === 'string' ? req.query.dateTo.trim() : '';
  const sortParam =
    typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';
  const idsParam =
    typeof req.query.ids === 'string' ? req.query.ids.trim() : '';

  const hasExplicitPagination =
    req.query.page !== undefined || req.query.limit !== undefined;
  const page = Math.max(
    1,
    Number.parseInt(String(req.query.page ?? '1'), 10) || 1
  );
  const requestedLimit = Number.parseInt(String(req.query.limit ?? '20'), 10);
  const limit = Math.min(
    100,
    Math.max(1, Number.isNaN(requestedLimit) ? 20 : requestedLimit)
  );

  const conditions: Record<string, unknown>[] = [];

  if (idsParam) {
    const validIds = idsParam
      .split(',')
      .map((s) => s.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));
    if (validIds.length === 0) {
      res.json({ items: [], total: 0, page: 1, limit, totalPages: 1, hasMore: false });
      return;
    }
    conditions.push({ _id: { $in: validIds } });
  }

  if (status && status !== 'all') {
    if (!VALID_SUBMISSION_STATUSES.has(status)) {
      res.json({ items: [], total: 0, page, limit, totalPages: 1, hasMore: false });
      return;
    }
    conditions.push({ status });
  }

  if (categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      res.json({ items: [], total: 0, page, limit, totalPages: 1, hasMore: false });
      return;
    }
    conditions.push({ categoryId: new mongoose.Types.ObjectId(categoryId) });
  }

  if (dateFrom || dateTo) {
    const dateRange: Record<string, Date> = {};
    let fromDate: Date | undefined;
    let toDate: Date | undefined;

    if (dateFrom) {
      const parsed = new Date(`${dateFrom}T00:00:00.000Z`);
      if (!Number.isNaN(parsed.getTime())) {
        fromDate = parsed;
        dateRange.$gte = parsed;
      }
    }
    if (dateTo) {
      const parsed = new Date(`${dateTo}T23:59:59.999Z`);
      if (!Number.isNaN(parsed.getTime())) {
        toDate = parsed;
        dateRange.$lte = parsed;
      }
    }

    if (fromDate && toDate && fromDate > toDate) {
      res.json({ items: [], total: 0, page, limit, totalPages: 1, hasMore: false });
      return;
    }

    if (Object.keys(dateRange).length > 0) {
      conditions.push({ submittedAt: dateRange });
    }
  }

  if (q) {
    const tokens = q.split(/\s+/).filter(Boolean).slice(0, 8);
    for (const token of tokens) {
      const regex = new RegExp(escapeRegex(token), 'i');
      conditions.push({
        $or: [
          { referenceCode: regex },
          { name: regex },
          { address: regex },
          { question: regex },
          { email: regex },
          { phone: regex },
        ],
      });
    }
  }

  const filter =
    conditions.length === 0
      ? {}
      : conditions.length === 1
        ? conditions[0]
        : { $and: conditions };

  const sortOrder: Record<string, 1 | -1> =
    sortParam === 'oldest'
      ? { submittedAt: 1, _id: 1 }
      : { submittedAt: -1, _id: -1 };

  const effectiveLimit = idsParam && !hasExplicitPagination ? 100 : limit;

  const [items, total] = await Promise.all([
    Submission.find(filter)
      .sort(sortOrder)
      .skip((page - 1) * effectiveLimit)
      .limit(effectiveLimit)
      .lean(),
    Submission.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / effectiveLimit));
  const hasMore = page * effectiveLimit < total;

  res.json({
    items: items.map((s) => serializeSubmission(s)),
    total,
    page,
    limit: effectiveLimit,
    totalPages,
    hasMore,
  });
});

adminRouter.get('/submissions/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Submission not found', 'SUBMISSION_NOT_FOUND');
  }

  const submission = await Submission.findById(id).lean();
  if (!submission) {
    throw new HttpError(404, 'Submission not found', 'SUBMISSION_NOT_FOUND');
  }

  res.json({ submission: serializeSubmission(submission) });
});

adminRouter.patch('/submissions/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Submission not found', 'SUBMISSION_NOT_FOUND');
  }

  const parsed = updateSubmissionSchema.parse(req.body);
  const updated = await Submission.findByIdAndUpdate(id, parsed, {
    new: true,
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new HttpError(404, 'Submission not found', 'SUBMISSION_NOT_FOUND');
  }

  res.json({ submission: serializeSubmission(updated) });
});

// ============================================================================
// 3. SESSIONS MANAGEMENT (Enforces sessionDate >= 2026-10-01)
// ============================================================================
adminRouter.get('/sessions', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const status =
    typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const dateFrom =
    typeof req.query.dateFrom === 'string' ? req.query.dateFrom.trim() : '';

  const filter: Record<string, unknown> = {};

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (dateFrom) {
    const parsedFrom = new Date(`${dateFrom}T00:00:00.000Z`);
    if (!Number.isNaN(parsedFrom.getTime())) {
      filter.sessionDate = { $gte: parsedFrom };
    }
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { code: regex },
      { 'title.hi': regex },
      { 'title.en': regex },
      { youtubeVideoId: regex },
      { youtubeUrl: regex },
    ];
  }

  const [sessions, qaCounts] = await Promise.all([
    Session.find(filter).sort({ sessionDate: -1 }).lean(),
    Answer.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $group: { _id: '$sessionId', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(qaCounts.map((row) => [String(row._id), row.count]));

  res.json({
    items: sessions.map((s) =>
      serializeSession(s, countMap.get(String(s._id)) ?? 0)
    ),
  });
});

adminRouter.post('/sessions', async (req, res) => {
  const parsed = createSessionSchema.parse(req.body);

  if (parsed.sessionDate < MIN_SESSION_DATE) {
    throw new HttpError(
      400,
      'sessionDate must be October 1, 2026 (2026-10-01) or later.',
      'INVALID_SESSION_DATE'
    );
  }

  const parsedFromUrl = parseYouTubeVideoId(parsed.youtubeUrl);
  const youtubeVideoId = isValidYouTubeVideoId(parsed.youtubeVideoId)
    ? parsed.youtubeVideoId.trim()
    : parsedFromUrl;
  if (!youtubeVideoId) {
    throw new HttpError(
      400,
      'Could not extract a valid 11-character YouTube video ID from youtubeUrl.',
      'INVALID_YOUTUBE_URL'
    );
  }

  const count = await Session.countDocuments();
  const ym = parsed.sessionDate.toISOString().slice(0, 7);
  const code =
    parsed.code ??
    `SES-${ym}-${String(count + 1).padStart(2, '0')}-${randomBytes(2).toString('hex').toUpperCase()}`;

  const created = await Session.create({
    code,
    title: parsed.title,
    sessionDate: parsed.sessionDate,
    location: parsed.location ?? {
      hi: '[प्लेसहोल्डर स्थान]',
      en: '[Placeholder Venue]',
    },
    youtubeUrl: parsed.youtubeUrl,
    youtubeVideoId,
    status: parsed.status,
    description: parsed.description ?? '',
  });

  res.status(201).json({ session: serializeSession(created, 0) });
});

adminRouter.get('/sessions/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Session not found', 'SESSION_NOT_FOUND');
  }

  const [session, linkedAnswers] = await Promise.all([
    Session.findById(id).lean(),
    Answer.find({ sessionId: new mongoose.Types.ObjectId(id) })
      .sort({ startTimeSec: 1 })
      .lean(),
  ]);

  if (!session) {
    throw new HttpError(404, 'Session not found', 'SESSION_NOT_FOUND');
  }

  res.json({
    session: serializeSession(session, linkedAnswers.length),
    answers: linkedAnswers.map((a) => serializeAnswer(a)),
  });
});

adminRouter.patch('/sessions/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Session not found', 'SESSION_NOT_FOUND');
  }

  const parsed = updateSessionSchema.parse(req.body);
  const session = await Session.findById(id);
  if (!session) {
    throw new HttpError(404, 'Session not found', 'SESSION_NOT_FOUND');
  }

  if (parsed.sessionDate !== undefined) {
    if (parsed.sessionDate < MIN_SESSION_DATE) {
      throw new HttpError(
        400,
        'sessionDate must be October 1, 2026 (2026-10-01) or later.',
        'INVALID_SESSION_DATE'
      );
    }
    session.sessionDate = parsed.sessionDate;
  }

  if (parsed.code !== undefined) session.code = parsed.code;
  if (parsed.title !== undefined) session.title = parsed.title;
  if (parsed.location !== undefined) session.location = parsed.location;
  if (parsed.status !== undefined) session.status = parsed.status;
  if (parsed.description !== undefined) session.description = parsed.description;

  if (parsed.youtubeUrl !== undefined) {
    const parsedFromUrl = parseYouTubeVideoId(parsed.youtubeUrl);
    const videoId = isValidYouTubeVideoId(parsed.youtubeVideoId)
      ? parsed.youtubeVideoId.trim()
      : parsedFromUrl;
    if (!videoId) {
      throw new HttpError(
        400,
        'Could not extract a valid 11-character YouTube video ID from youtubeUrl.',
        'INVALID_YOUTUBE_URL'
      );
    }
    session.youtubeUrl = parsed.youtubeUrl;
    session.youtubeVideoId = videoId;
  } else if (parsed.youtubeVideoId !== undefined) {
    if (!isValidYouTubeVideoId(parsed.youtubeVideoId)) {
      throw new HttpError(
        400,
        'Invalid YouTube video ID format.',
        'INVALID_YOUTUBE_URL'
      );
    }
    session.youtubeVideoId = parsed.youtubeVideoId.trim();
  }

  await session.save();

  const linkedCount = await Answer.countDocuments({ sessionId: session._id });
  res.json({ session: serializeSession(session, linkedCount) });
});

adminRouter.delete('/sessions/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Session not found', 'SESSION_NOT_FOUND');
  }

  const linkedCount = await Answer.countDocuments({ sessionId: id });
  if (linkedCount > 0) {
    throw new HttpError(
      409,
      'Cannot delete a session that has linked Q&A entries.',
      'SESSION_HAS_ANSWERS'
    );
  }

  const deleted = await Session.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, 'Session not found', 'SESSION_NOT_FOUND');
  }

  res.json({ success: true });
});

// ============================================================================
// 4. ANSWERS / Q&A MANAGEMENT & DRAFTS QUEUE
//    Enforces startTimeSec < endTimeSec & auto-appends revisions on PATCH
// ============================================================================
adminRouter.get('/answers', async (req, res) => {
  const status =
    typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const sessionId =
    typeof req.query.sessionId === 'string' ? req.query.sessionId.trim() : '';
  const categoryId =
    typeof req.query.categoryId === 'string' ? req.query.categoryId.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const readiness =
    typeof req.query.readiness === 'string' ? req.query.readiness.trim() : '';

  const filter: Record<string, unknown> = {};

  if (status && status !== 'all') {
    filter.status = status;
  }
  if (sessionId) {
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      res.json({ items: [] });
      return;
    }
    filter.sessionId = new mongoose.Types.ObjectId(sessionId);
  }
  if (categoryId) {
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      res.json({ items: [] });
      return;
    }
    filter.categoryId = new mongoose.Types.ObjectId(categoryId);
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { 'question.hi': regex },
      { 'question.en': regex },
      { 'answer.hi': regex },
      { 'answer.en': regex },
    ];
  }

  let items = await Answer.find(filter).sort({ updatedAt: -1 }).lean();

  if (readiness === 'ready') {
    items = items.filter(
      (a) =>
        Boolean(a.question?.hi?.trim()) &&
        Boolean(a.answer?.hi?.trim()) &&
        Boolean(a.question?.en?.trim()) &&
        Boolean(a.answer?.en?.trim())
    );
  } else if (readiness === 'needs_translation') {
    items = items.filter(
      (a) =>
        !a.question?.hi?.trim() ||
        !a.answer?.hi?.trim() ||
        !a.question?.en?.trim() ||
        !a.answer?.en?.trim()
    );
  }

  res.json({
    items: items.map((a) => serializeAnswer(a)),
  });
});

adminRouter.get('/answers/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Answer not found', 'ANSWER_NOT_FOUND');
  }

  const answer = await Answer.findById(id).lean();
  if (!answer) {
    throw new HttpError(404, 'Answer not found', 'ANSWER_NOT_FOUND');
  }

  res.json({ answer: serializeAnswer(answer) });
});

adminRouter.post('/answers', async (req, res) => {
  const parsed = createAnswerSchema.parse(req.body);

  const [sessionExists, categoryExists] = await Promise.all([
    Session.exists({ _id: parsed.sessionId }),
    Category.exists({ _id: parsed.categoryId }),
  ]);

  if (!sessionExists) {
    throw new HttpError(400, 'Linked session does not exist', 'INVALID_SESSION');
  }
  if (!categoryExists) {
    throw new HttpError(400, 'Selected category does not exist', 'INVALID_CATEGORY');
  }

  if (parsed.status === 'published') {
    const isBilingualComplete =
      Boolean(parsed.question.hi.trim()) &&
      Boolean(parsed.answer.hi.trim()) &&
      Boolean(parsed.question.en.trim()) &&
      Boolean(parsed.answer.en.trim());
    if (!isBilingualComplete) {
      throw new HttpError(
        400,
        'Both Hindi and English question and answer content are required to publish.',
        'INCOMPLETE_TRANSLATION'
      );
    }
  }

  const now = new Date();
  const isPublished = parsed.status === 'published';

  const created = await Answer.create({
    sessionId: parsed.sessionId,
    categoryId: parsed.categoryId,
    question: parsed.question,
    answer: parsed.answer,
    startTimeSec: parsed.startTimeSec,
    endTimeSec: parsed.endTimeSec,
    status: parsed.status,
    isVerified: isPublished,
    verifiedAt: isPublished ? now : undefined,
    revisions: [
      {
        version: 1,
        editedBy: req.admin!.displayName,
        editedAt: now,
        summary:
          parsed.revisionSummary ||
          (isPublished
            ? 'Created and published verified Q&A entry'
            : 'Created initial Q&A draft'),
      },
    ],
  });

  res.status(201).json({ answer: serializeAnswer(created) });
});

adminRouter.post('/answers/bulk', async (req, res) => {
  const parsed = bulkCreateAnswersSchema.parse(req.body);

  const distinctCategoryIds = Array.from(
    new Set(parsed.items.map((item) => item.categoryId))
  );
  const [sessionExists, existingCategoryCount] = await Promise.all([
    Session.exists({ _id: parsed.sessionId }),
    Category.countDocuments({
      _id: {
        $in: distinctCategoryIds.map((cid) => new mongoose.Types.ObjectId(cid)),
      },
    }),
  ]);
  if (!sessionExists) {
    throw new HttpError(400, 'Linked session does not exist', 'INVALID_SESSION');
  }
  if (existingCategoryCount !== distinctCategoryIds.length) {
    throw new HttpError(
      400,
      'One or more selected categories do not exist',
      'INVALID_CATEGORY'
    );
  }

  const now = new Date();
  const docsToInsert = parsed.items.map((item) => ({
    sessionId: parsed.sessionId,
    categoryId: item.categoryId,
    question: item.question,
    answer: item.answer,
    startTimeSec: item.startTimeSec,
    endTimeSec: item.endTimeSec,
    status: 'draft' as const,
    isVerified: false,
    revisions: [
      {
        version: 1,
        editedBy: req.admin!.displayName,
        editedAt: now,
        summary: 'Created via Bulk Q&A Editor as draft',
      },
    ],
  }));

  const created = await Answer.insertMany(docsToInsert);
  res.status(201).json({
    items: created.map((a) => serializeAnswer(a)),
  });
});

adminRouter.patch('/answers/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Answer not found', 'ANSWER_NOT_FOUND');
  }

  const parsed = updateAnswerSchema.parse(req.body);
  const answerDoc = await Answer.findById(id);
  if (!answerDoc) {
    throw new HttpError(404, 'Answer not found', 'ANSWER_NOT_FOUND');
  }

  const nextStart = parsed.startTimeSec ?? answerDoc.startTimeSec;
  const nextEnd = parsed.endTimeSec ?? answerDoc.endTimeSec;
  if (nextStart >= nextEnd) {
    throw new HttpError(
      400,
      'startTimeSec must be strictly less than endTimeSec',
      'INVALID_TIME_RANGE'
    );
  }

  const nextQuestion = parsed.question ?? answerDoc.question;
  const nextAnswer = parsed.answer ?? answerDoc.answer;
  const previousStatus = answerDoc.status;
  const nextStatus = parsed.status ?? answerDoc.status;

  if (!nextQuestion.hi.trim() && !nextQuestion.en.trim()) {
    throw new HttpError(
      400,
      'Question text is required in at least one language.',
      'QUESTION_REQUIRED'
    );
  }

  if (nextStatus === 'published') {
    const isBilingualComplete =
      Boolean(nextQuestion.hi.trim()) &&
      Boolean(nextAnswer.hi.trim()) &&
      Boolean(nextQuestion.en.trim()) &&
      Boolean(nextAnswer.en.trim());
    if (!isBilingualComplete) {
      throw new HttpError(
        400,
        'Both Hindi and English question and answer content are required to publish.',
        'INCOMPLETE_TRANSLATION'
      );
    }
  }

  if (parsed.sessionId !== undefined) {
    const sessionExists = await Session.exists({ _id: parsed.sessionId });
    if (!sessionExists) {
      throw new HttpError(400, 'Linked session does not exist', 'INVALID_SESSION');
    }
    answerDoc.sessionId = new mongoose.Types.ObjectId(parsed.sessionId);
  }
  if (parsed.categoryId !== undefined) {
    const categoryExists = await Category.exists({ _id: parsed.categoryId });
    if (!categoryExists) {
      throw new HttpError(400, 'Selected category does not exist', 'INVALID_CATEGORY');
    }
    answerDoc.categoryId = new mongoose.Types.ObjectId(parsed.categoryId);
  }
  answerDoc.question = nextQuestion;
  answerDoc.answer = nextAnswer;
  answerDoc.startTimeSec = nextStart;
  answerDoc.endTimeSec = nextEnd;
  answerDoc.status = nextStatus;

  const now = new Date();
  if (nextStatus === 'published') {
    answerDoc.isVerified = true;
    answerDoc.verifiedAt = answerDoc.verifiedAt ?? now;
  } else {
    answerDoc.isVerified = false;
  }

  // Always auto-append a revisions log entry on every PATCH /api/v1/admin/answers/:id
  const nextVersion = answerDoc.revisions.length + 1;
  const autoSummary =
    parsed.revisionSummary ||
    (nextStatus === 'published' && previousStatus !== 'published'
      ? 'Verified and published bilingual Q&A'
      : nextStatus === 'draft' && previousStatus === 'published'
        ? 'Unpublished Q&A back to draft'
        : 'Updated Q&A entry');

  answerDoc.revisions.unshift({
    version: nextVersion,
    editedBy: req.admin!.displayName,
    editedAt: now,
    summary: autoSummary,
  });

  await answerDoc.save();

  res.json({ answer: serializeAnswer(answerDoc) });
});

adminRouter.delete('/answers/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Answer not found', 'ANSWER_NOT_FOUND');
  }

  const deleted = await Answer.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, 'Answer not found', 'ANSWER_NOT_FOUND');
  }

  res.json({ success: true });
});

// ============================================================================
// 5. CATEGORIES MANAGEMENT
// ============================================================================
adminRouter.get('/categories', async (_req, res) => {
  const categories = await Category.find()
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  res.json({ items: categories.map((c) => serializeCategory(c)) });
});

adminRouter.post('/categories', async (req, res) => {
  const parsed = createCategorySchema.parse(req.body);
  const count = await Category.countDocuments();
  const baseSlug = slugify(parsed.name.en);
  const slugExists = await Category.exists({ slug: baseSlug });
  const slug = slugExists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created = await Category.create({
    slug,
    name: parsed.name,
    description: parsed.description ?? {
      hi: `${parsed.name.hi} से संबंधित प्रश्नोत्तर।`,
      en: `Verified Q&As categorized under ${parsed.name.en}.`,
    },
    displayOrder: parsed.displayOrder ?? count + 1,
  });

  res.status(201).json({ category: serializeCategory(created) });
});

adminRouter.patch('/categories/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  }

  const parsed = updateCategorySchema.parse(req.body);
  const updated = await Category.findByIdAndUpdate(id, parsed, {
    new: true,
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new HttpError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  }

  res.json({ category: serializeCategory(updated) });
});

adminRouter.delete('/categories/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  }

  const [answerCount, subCount] = await Promise.all([
    Answer.countDocuments({ categoryId: id }),
    Submission.countDocuments({ categoryId: id }),
  ]);

  if (answerCount > 0 || subCount > 0) {
    throw new HttpError(
      409,
      'Cannot delete a category referenced by existing answers or submissions.',
      'CATEGORY_IN_USE'
    );
  }

  const deleted = await Category.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  }

  res.json({ success: true });
});

// ============================================================================
// 6. PUNYARJAK (PATRONS) MANAGEMENT
// ============================================================================
adminRouter.get('/punyarjaks', async (_req, res) => {
  const patrons = await Punyarjak.find()
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  res.json({ items: patrons.map((p) => serializePunyarjak(p)) });
});

adminRouter.post('/punyarjaks', async (req, res) => {
  const parsed = createPunyarjakSchema.parse(req.body);
  const count = await Punyarjak.countDocuments();

  const created = await Punyarjak.create({
    name: parsed.name,
    city: parsed.city,
    nameLocalized: parsed.nameLocalized ?? {
      en: parsed.name,
      hi: parsed.name,
    },
    cityLocalized: parsed.cityLocalized ?? {
      en: parsed.city,
      hi: parsed.city,
    },
    photoUrl: parsed.photoUrl ?? '',
    displayOrder: parsed.displayOrder ?? count + 1,
  });

  res.status(201).json({ punyarjak: serializePunyarjak(created) });
});

adminRouter.patch('/punyarjaks/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Patron not found', 'PATRON_NOT_FOUND');
  }

  const parsed = updatePunyarjakSchema.parse(req.body);
  const updated = await Punyarjak.findByIdAndUpdate(id, parsed, {
    new: true,
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new HttpError(404, 'Patron not found', 'PATRON_NOT_FOUND');
  }

  res.json({ punyarjak: serializePunyarjak(updated) });
});

adminRouter.delete('/punyarjaks/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Patron not found', 'PATRON_NOT_FOUND');
  }

  const deleted = await Punyarjak.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, 'Patron not found', 'PATRON_NOT_FOUND');
  }

  res.json({ success: true });
});

// ============================================================================
// 7. INSTITUTIONAL SITE SETTINGS
// ============================================================================
adminRouter.get('/settings', async (_req, res) => {
  const settings = await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default' } },
    { new: true, upsert: true }
  ).lean();

  res.json({ settings: serializeSiteSettings(settings) });
});

adminRouter.patch('/settings', async (req, res) => {
  const parsed = updateSiteSettingsSchema.parse(req.body);
  const updated = await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: parsed },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  res.json({ settings: serializeSiteSettings(updated) });
});
