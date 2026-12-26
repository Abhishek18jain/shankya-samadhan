import { z } from 'zod';
import { MIN_SESSION_DATE } from '../config/env.js';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const objectIdSchema = z
  .string()
  .regex(objectIdRegex, 'Must be a valid MongoDB ObjectId');

export const bilingualRequiredSchema = z.object({
  hi: z.string().trim().min(1, 'Hindi text is required'),
  en: z.string().trim().min(1, 'English text is required'),
});

export const bilingualOptionalSchema = z.object({
  hi: z.string().trim().default(''),
  en: z.string().trim().default(''),
});

// --- Auth Schemas ---
export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128),
});

// --- Public Submission Schema ---
export const createPublicSubmissionSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(150),
  address: z.string().trim().min(2, 'Address / City is required').max(250),
  categoryId: objectIdSchema.optional(),
  question: z
    .string()
    .trim()
    .min(15, 'Question must be at least 15 characters')
    .max(1000, 'Question cannot exceed 1000 characters'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => {
        if (!val) return true;
        const digits = val.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: 'Phone number must contain 10 to 15 digits' }
    ),
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .optional()
    .or(z.literal('')),
});

// --- Admin Submission Update Schema ---
export const updateSubmissionSchema = z.object({
  status: z
    .enum(['pending', 'reviewed', 'shortlisted', 'answered', 'archived'])
    .optional(),
  internalNote: z.string().trim().max(2000).optional(),
});

// --- Session Schemas ---
const sessionDateSchema = z
  .union([z.string().min(1), z.date()])
  .transform((val) => (val instanceof Date ? val : new Date(val)))
  .refine((d) => !Number.isNaN(d.getTime()), {
    message: 'Invalid session date',
  })
  .refine((d) => d >= MIN_SESSION_DATE, {
    message: 'sessionDate must be October 1, 2026 (2026-10-01) or later',
  });

export const createSessionSchema = z.object({
  code: z.string().trim().min(3).max(50).optional(),
  title: bilingualRequiredSchema,
  sessionDate: sessionDateSchema,
  location: bilingualOptionalSchema.optional(),
  youtubeUrl: z.string().trim().min(5, 'YouTube URL is required'),
  youtubeVideoId: z.string().trim().optional(),
  status: z.enum(['draft', 'published']).default('draft'),
  description: z.string().trim().max(2000).optional().default(''),
});

export const updateSessionSchema = z.object({
  code: z.string().trim().min(3).max(50).optional(),
  title: bilingualRequiredSchema.optional(),
  sessionDate: sessionDateSchema.optional(),
  location: bilingualOptionalSchema.optional(),
  youtubeUrl: z.string().trim().min(5).optional(),
  youtubeVideoId: z.string().trim().optional(),
  status: z.enum(['draft', 'published']).optional(),
  description: z.string().trim().max(2000).optional(),
});

// --- Answer Schemas ---
export const createAnswerSchema = z
  .object({
    sessionId: objectIdSchema,
    categoryId: objectIdSchema,
    question: bilingualOptionalSchema,
    answer: bilingualOptionalSchema,
    startTimeSec: z.number().int().min(0),
    endTimeSec: z.number().int().min(1),
    status: z.enum(['draft', 'published']).default('draft'),
    revisionSummary: z.string().trim().max(300).optional(),
  })
  .refine((data) => data.startTimeSec < data.endTimeSec, {
    message: 'startTimeSec must be strictly less than endTimeSec',
    path: ['endTimeSec'],
  })
  .refine(
    (data) => Boolean(data.question.hi.trim() || data.question.en.trim()),
    {
      message: 'Question text is required in at least one language',
      path: ['question'],
    }
  );

export const bulkCreateAnswersSchema = z.object({
  sessionId: objectIdSchema,
  items: z
    .array(
      z
        .object({
          categoryId: objectIdSchema,
          question: bilingualOptionalSchema,
          answer: bilingualOptionalSchema,
          startTimeSec: z.number().int().min(0),
          endTimeSec: z.number().int().min(1),
        })
        .refine((item) => item.startTimeSec < item.endTimeSec, {
          message: 'startTimeSec must be strictly less than endTimeSec',
          path: ['endTimeSec'],
        })
        .refine(
          (item) => Boolean(item.question.hi.trim() || item.question.en.trim()),
          {
            message: 'Question text is required in at least one language',
            path: ['question'],
          }
        )
    )
    .min(1, 'At least one Q&A row is required')
    .max(100),
});

export const updateAnswerSchema = z.object({
  sessionId: objectIdSchema.optional(),
  categoryId: objectIdSchema.optional(),
  question: bilingualOptionalSchema.optional(),
  answer: bilingualOptionalSchema.optional(),
  startTimeSec: z.number().int().min(0).optional(),
  endTimeSec: z.number().int().min(1).optional(),
  status: z.enum(['draft', 'published']).optional(),
  revisionSummary: z.string().trim().max(300).optional(),
});

// --- Category Schemas ---
export const createCategorySchema = z.object({
  name: bilingualRequiredSchema,
  description: bilingualOptionalSchema.optional(),
  displayOrder: z.number().int().min(0).optional(),
});

export const updateCategorySchema = z.object({
  name: bilingualRequiredSchema.optional(),
  description: bilingualOptionalSchema.optional(),
  displayOrder: z.number().int().min(0).optional(),
});

const safeHttpUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Photo URL must be a valid http:// or https:// URL' }
  );

// --- Punyarjak (Patrons) Schemas ---
export const createPunyarjakSchema = z.object({
  name: z.string().trim().min(1, 'Patron name is required').max(150),
  city: z.string().trim().min(1, 'Patron city is required').max(150),
  nameLocalized: bilingualOptionalSchema.optional(),
  cityLocalized: bilingualOptionalSchema.optional(),
  photoUrl: safeHttpUrlSchema.optional().default(''),
  displayOrder: z.number().int().min(0).optional(),
});

export const updatePunyarjakSchema = createPunyarjakSchema.partial();

// --- SiteSettings Schema ---
export const updateSiteSettingsSchema = z.object({
  contactEmail: z.string().trim().email().optional(),
  contactAddress: z.string().trim().min(1).max(400).optional(),
  contactPhone: z.string().trim().min(1).max(80).optional(),
  contactHours: z.string().trim().min(1).max(200).optional(),
  footerNote: bilingualRequiredSchema.optional(),
});
