export type Language = 'hi' | 'en';

export interface BilingualText {
  hi: string;
  en: string;
}

export interface Category {
  id: string;
  slug: string;
  name: BilingualText;
  description: BilingualText;
  displayOrder: number;
}

export type SessionStatus = 'draft' | 'published';

export interface Session {
  id: string;
  code: string;
  title: BilingualText;
  /** ISO 8601 date string (October 2026 onward, e.g. '2026-10-12') */
  date: string;
  location: BilingualText;
  youtubeUrl: string;
  youtubeVideoId: string;
  status: SessionStatus;
  description?: string;
  notes?: BilingualText;
  createdAt: string;
  linkedQACount?: number;
  questionCount?: number;
}

export type AnswerStatus = 'draft' | 'published';

export interface AnswerRevision {
  id: string;
  version: number;
  editedBy: string;
  editedAt: string;
  summary: string;
}

export interface Answer {
  id: string;
  sessionId: string;
  categoryId: string;
  question: BilingualText;
  /** Verified editorial answer text */
  answer: BilingualText;
  /** Segment start timestamp in seconds within the linked YouTube session */
  startTime: number;
  /** Segment end timestamp in seconds within the linked YouTube session */
  endTime: number;
  status: AnswerStatus;
  isVerified: boolean;
  verifiedAt?: string;
  revisions: AnswerRevision[];
  createdAt: string;
  updatedAt: string;
}

export type SubmissionStatus =
  | 'pending'
  | 'reviewed'
  | 'shortlisted'
  | 'answered'
  | 'archived';

export interface Submission {
  id: string;
  referenceCode: string;
  name: string;
  address: string;
  /** Optional legacy Category.id reference */
  category?: string;
  categoryId?: string;
  question: string;
  phone?: string;
  email?: string;
  status: SubmissionStatus;
  submittedAt: string;
  internalNote?: string;
}

export interface Punyarjak {
  id: string;
  name: string;
  city: string;
  photoUrl: string;
  /** Optional bilingual labels for UI localization while preserving base fields */
  nameLocalized?: BilingualText;
  cityLocalized?: BilingualText;
}

export interface SiteSettings {
  contactEmail: string;
  contactAddress: string;
  contactPhone: string;
  contactHours: string;
  footerNote: BilingualText;
}

export interface AdminProfile {
  displayName: string;
  email: string;
}
