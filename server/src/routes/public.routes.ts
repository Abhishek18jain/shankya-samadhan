import { Router } from 'express';
import mongoose from 'mongoose';
import {
  Answer,
  Category,
  Punyarjak,
  Session,
  SiteSettings,
  Submission,
} from '../models/index.js';
import { publicSubmissionRateLimiter } from '../middleware/rateLimiters.js';
import { HttpError } from '../middleware/errorHandler.js';
import { createPublicSubmissionSchema } from '../validators/schemas.js';
import {
  escapeRegex,
  generateSubmissionReferenceCode,
} from '../utils/helpers.js';
import {
  serializeAnswer,
  serializeCategory,
  serializePunyarjak,
  serializeSession,
  serializeSiteSettings,
  serializeSubmission,
} from '../utils/serializers.js';

export const publicRouter = Router();

/**
 * GET /api/v1/public/home
 * Aggregated homepage payload: recent published answers, categories, patrons, and settings.
 */
publicRouter.get('/home', async (_req, res) => {
  const [recentAnswers, categories, patrons, settingsDoc] = await Promise.all([
    Answer.find({ status: 'published' })
      .sort({ verifiedAt: -1, createdAt: -1 })
      .limit(6)
      .lean(),
    Category.find().sort({ displayOrder: 1, createdAt: 1 }).lean(),
    Punyarjak.find().sort({ displayOrder: 1, createdAt: 1 }).limit(10).lean(),
    SiteSettings.findOne({ key: 'default' }).lean(),
  ]);

  res.json({
    recentAnswers: recentAnswers.map((a) => serializeAnswer(a)),
    categories: categories.map((c) => serializeCategory(c)),
    punyarjaks: patrons.map((p) => serializePunyarjak(p)),
    settings: settingsDoc ? serializeSiteSettings(settingsDoc) : null,
  });
});

/**
 * GET /api/v1/public/categories
 */
publicRouter.get('/categories', async (_req, res) => {
  const categories = await Category.find()
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  res.json({
    items: categories.map((c) => serializeCategory(c)),
  });
});

/**
 * GET /api/v1/public/sessions
 * Returns published sessions (plus any session referenced by at least one published answer),
 * sorted newest first, with published question counts (single aggregation, no N+1) and optional pagination.
 */
publicRouter.get('/sessions', async (req, res) => {
  const hasPagination =
    req.query.page !== undefined || req.query.limit !== undefined;
  const page = Math.max(
    1,
    Number.parseInt(String(req.query.page ?? '1'), 10) || 1
  );
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(String(req.query.limit ?? '12'), 10) || 12)
  );

  // Single aggregation to get published question counts per session (avoids N+1 queries)
  const publishedCounts = await Answer.aggregate<{
    _id: mongoose.Types.ObjectId;
    count: number;
  }>([
    { $match: { status: 'published' } },
    { $group: { _id: '$sessionId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(
    publishedCounts.map((row) => [String(row._id), row.count])
  );
  const publishedAnswerSessionIds = publishedCounts.map((row) => row._id);

  const filter = {
    $or: [
      { status: 'published' },
      ...(publishedAnswerSessionIds.length > 0
        ? [{ _id: { $in: publishedAnswerSessionIds } }]
        : []),
    ],
  };

  const sortOrder: Record<string, 1 | -1> = {
    sessionDate: -1,
    createdAt: -1,
    _id: -1,
  };

  if (hasPagination) {
    const [sessions, total] = await Promise.all([
      Session.find(filter)
        .sort(sortOrder)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Session.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    const hasMore = page * limit < total;

    res.json({
      items: sessions.map((s) =>
        serializeSession(s, countMap.get(String(s._id)) ?? 0)
      ),
      total,
      page,
      limit,
      totalPages,
      hasMore,
    });
    return;
  }

  const sessions = await Session.find(filter).sort(sortOrder).lean();
  const total = sessions.length;

  res.json({
    items: sessions.map((s) =>
      serializeSession(s, countMap.get(String(s._id)) ?? 0)
    ),
    total,
    page: 1,
    limit: total || limit,
    totalPages: 1,
    hasMore: false,
  });
});

/**
 * GET /api/v1/public/sessions/:id
 * Returns a single publicly visible session and its published Q&As (strictly scoped to this sessionId),
 * ordered chronologically within the session, with optional pagination.
 */
publicRouter.get('/sessions/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Published session not found', 'SESSION_NOT_FOUND');
  }

  const sessionObjectId = new mongoose.Types.ObjectId(id);
  const hasPagination =
    req.query.page !== undefined || req.query.limit !== undefined;
  const page = Math.max(
    1,
    Number.parseInt(String(req.query.page ?? '1'), 10) || 1
  );
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(String(req.query.limit ?? '20'), 10) || 20)
  );

  const answerFilter = {
    sessionId: sessionObjectId,
    status: 'published',
  };

  const answersQuery = Answer.find(answerFilter).sort({
    startTimeSec: 1,
    createdAt: 1,
    _id: 1,
  });

  if (hasPagination) {
    answersQuery.skip((page - 1) * limit).limit(limit);
  }

  const [sessionDoc, publishedAnswers, total] = await Promise.all([
    Session.findById(sessionObjectId).lean(),
    answersQuery.lean(),
    Answer.countDocuments(answerFilter),
  ]);

  if (!sessionDoc || (sessionDoc.status !== 'published' && total === 0)) {
    throw new HttpError(404, 'Published session not found', 'SESSION_NOT_FOUND');
  }

  const effectiveLimit = hasPagination ? limit : total || limit;
  const totalPages = hasPagination ? Math.max(1, Math.ceil(total / limit)) : 1;
  const hasMore = hasPagination ? page * limit < total : false;

  res.json({
    session: serializeSession(sessionDoc, total),
    items: publishedAnswers.map((a) => serializeAnswer(a)),
    total,
    page: hasPagination ? page : 1,
    limit: effectiveLimit,
    totalPages,
    hasMore,
  });
});

/**
 * GET /api/v1/public/answers
 * Hard-filters { status: 'published' } on every query.
 * Supports multi-token keyword search, session filter, date range, sorting, and batch pagination.
 */
publicRouter.get('/answers', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const categoryParam =
    typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const sessionId =
    typeof req.query.sessionId === 'string' ? req.query.sessionId.trim() : '';
  const dateFrom =
    typeof req.query.dateFrom === 'string' ? req.query.dateFrom.trim() : '';
  const dateTo =
    typeof req.query.dateTo === 'string' ? req.query.dateTo.trim() : '';
  const sortParam =
    typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

  const page = Math.max(
    1,
    Number.parseInt(String(req.query.page ?? '1'), 10) || 1
  );
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(String(req.query.limit ?? '6'), 10) || 6)
  );

  // Hard filter: NEVER expose drafts on /api/v1/public/answers*
  const conditions: Record<string, unknown>[] = [{ status: 'published' }];

  if (categoryParam) {
    const ids = categoryParam
      .split(',')
      .map((s) => s.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (ids.length === 0) {
      res.json({ items: [], total: 0, page, limit, totalPages: 1, hasMore: false });
      return;
    }
    conditions.push({
      categoryId: {
        $in: ids.map((id) => new mongoose.Types.ObjectId(id)),
      },
    });
  }

  if (sessionId) {
    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      res.json({ items: [], total: 0, page, limit, totalPages: 1, hasMore: false });
      return;
    }
    conditions.push({ sessionId: new mongoose.Types.ObjectId(sessionId) });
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
      conditions.push({
        $or: [
          { verifiedAt: dateRange },
          { verifiedAt: { $exists: false }, createdAt: dateRange },
          { verifiedAt: null, createdAt: dateRange },
        ],
      });
    }
  }

  if (q) {
    const tokens = q.split(/\s+/).filter(Boolean).slice(0, 8);
    const tokenRegexes = tokens.map((token) => new RegExp(escapeRegex(token), 'i'));

    const [matchingSessions, matchingCategories] = await Promise.all([
      Session.find({
        $and: tokenRegexes.map((rx) => ({
          $or: [{ 'title.hi': rx }, { 'title.en': rx }],
        })),
      })
        .select('_id')
        .lean(),
      Category.find({
        $and: tokenRegexes.map((rx) => ({
          $or: [{ 'name.hi': rx }, { 'name.en': rx }],
        })),
      })
        .select('_id')
        .lean(),
    ]);

    const matchingSessionIds = matchingSessions.map((s) => s._id);
    const matchingCategoryIds = matchingCategories.map((c) => c._id);

    const textTokenConditions = tokenRegexes.map((tokenRegex) => ({
      $or: [
        { 'question.hi': tokenRegex },
        { 'question.en': tokenRegex },
        { 'answer.hi': tokenRegex },
        { 'answer.en': tokenRegex },
      ],
    }));

    const searchOr: Record<string, unknown>[] = [
      textTokenConditions.length === 1
        ? textTokenConditions[0]
        : { $and: textTokenConditions },
    ];
    if (matchingSessionIds.length > 0) {
      searchOr.push({ sessionId: { $in: matchingSessionIds } });
    }
    if (matchingCategoryIds.length > 0) {
      searchOr.push({ categoryId: { $in: matchingCategoryIds } });
    }

    conditions.push(searchOr.length === 1 ? searchOr[0] : { $or: searchOr });
  }

  const filter =
    conditions.length === 1 ? conditions[0] : { $and: conditions };

  const sortOrder: Record<string, 1 | -1> =
    sortParam === 'oldest'
      ? { verifiedAt: 1, createdAt: 1, _id: 1 }
      : { verifiedAt: -1, createdAt: -1, _id: -1 };

  const [items, total] = await Promise.all([
    Answer.find(filter)
      .sort(sortOrder)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Answer.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const hasMore = page * limit < total;

  res.json({
    items: items.map((a) => serializeAnswer(a)),
    total,
    page,
    limit,
    totalPages,
    hasMore,
  });
});

/**
 * GET /api/v1/public/answers/:id
 * Hard-filters { _id: id, status: 'published' } and returns up to 3 related published answers.
 */
publicRouter.get('/answers/:id', async (req, res) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new HttpError(404, 'Published answer not found', 'ANSWER_NOT_FOUND');
  }

  const answerDoc = await Answer.findOne({
    _id: new mongoose.Types.ObjectId(id),
    status: 'published',
  }).lean();

  if (!answerDoc) {
    throw new HttpError(404, 'Published answer not found', 'ANSWER_NOT_FOUND');
  }

  const [sessionDoc, categoryDoc, sameCategoryRelated] = await Promise.all([
    // Once an Answer is published, always resolve its linked Session so its YouTube clip plays
    Session.findById(answerDoc.sessionId).lean(),
    Category.findById(answerDoc.categoryId).lean(),
    Answer.find({
      _id: { $ne: answerDoc._id },
      categoryId: answerDoc.categoryId,
      status: 'published',
    })
      .sort({ verifiedAt: -1, createdAt: -1 })
      .limit(3)
      .lean(),
  ]);

  let relatedDocs = sameCategoryRelated;
  if (relatedDocs.length < 3) {
    const excludeIds = [
      answerDoc._id,
      ...relatedDocs.map((doc) => doc._id),
    ];
    const fallbackDocs = await Answer.find({
      _id: { $nin: excludeIds },
      status: 'published',
    })
      .sort({ verifiedAt: -1, createdAt: -1 })
      .limit(3 - relatedDocs.length)
      .lean();
    relatedDocs = [...relatedDocs, ...fallbackDocs];
  }

  res.json({
    answer: serializeAnswer(answerDoc),
    session: sessionDoc ? serializeSession(sessionDoc) : null,
    category: categoryDoc ? serializeCategory(categoryDoc) : null,
    related: relatedDocs.map((a) => serializeAnswer(a)),
  });
});

/**
 * POST /api/v1/public/submissions
 * Rate-limited visitor Jigyasa submission (no login required).
 */
publicRouter.post(
  '/submissions',
  publicSubmissionRateLimiter,
  async (req, res) => {
    const parsed = createPublicSubmissionSchema.parse(req.body);

    if (parsed.categoryId) {
      const categoryExists = await Category.exists({ _id: parsed.categoryId });
      if (!categoryExists) {
        throw new HttpError(400, 'Selected category does not exist', 'INVALID_CATEGORY');
      }
    }

    // Generate unique reference code and safely retry on unlikely concurrent E11000 collision
    let created = null;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const referenceCode = generateSubmissionReferenceCode();
      try {
        created = await Submission.create({
          referenceCode,
          name: parsed.name,
          address: parsed.address,
          ...(parsed.categoryId ? { categoryId: parsed.categoryId } : {}),
          question: parsed.question,
          phone: parsed.phone || undefined,
          email: parsed.email || undefined,
          status: 'pending',
          submittedAt: new Date(),
        });
        break;
      } catch (err) {
        const mongoErr = err as {
          code?: number;
          keyPattern?: Record<string, unknown>;
        };
        if (
          mongoErr?.code === 11000 &&
          mongoErr.keyPattern?.referenceCode &&
          attempt < 4
        ) {
          continue;
        }
        throw err;
      }
    }

    if (!created) {
      throw new HttpError(
        500,
        'Unable to generate a unique reference code. Please try again.',
        'REFERENCE_CODE_GENERATION_FAILED'
      );
    }

    res.status(201).json({
      referenceCode: created.referenceCode,
      submission: serializeSubmission(created),
    });
  }
);

/**
 * GET /api/v1/public/punyarjaks
 */
publicRouter.get('/punyarjaks', async (_req, res) => {
  const patrons = await Punyarjak.find()
    .sort({ displayOrder: 1, createdAt: 1 })
    .limit(10)
    .lean();
  res.json({
    items: patrons.map((p) => serializePunyarjak(p)),
  });
});

/**
 * GET /api/v1/public/settings
 */
publicRouter.get('/settings', async (_req, res) => {
  const settingsDoc = await SiteSettings.findOne({ key: 'default' }).lean();
  res.json({
    settings: settingsDoc ? serializeSiteSettings(settingsDoc) : null,
  });
});
