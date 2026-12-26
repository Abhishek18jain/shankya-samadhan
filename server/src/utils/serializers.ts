import type {
  IAnswer,
  ICategory,
  IPunyarjak,
  ISession,
  ISiteSettings,
  ISubmission,
} from '../models/index.js';

export function serializeCategory(doc: ICategory | Record<string, unknown>) {
  const d = doc as Record<string, unknown>;
  return {
    id: String(d._id),
    slug: d.slug,
    name: d.name,
    description: d.description,
    displayOrder: d.displayOrder,
  };
}

export function serializeSession(
  doc: ISession | Record<string, unknown>,
  linkedQACount?: number
) {
  const d = doc as Record<string, unknown>;
  const rawDate = d.sessionDate instanceof Date
    ? d.sessionDate
    : new Date(String(d.sessionDate));

  return {
    id: String(d._id),
    code: d.code,
    title: d.title,
    sessionDate: rawDate.toISOString(),
    date: rawDate.toISOString().slice(0, 10),
    location: d.location,
    youtubeUrl: d.youtubeUrl,
    youtubeVideoId: d.youtubeVideoId,
    status: d.status,
    description: d.description ?? '',
    createdAt:
      d.createdAt instanceof Date
        ? d.createdAt.toISOString()
        : String(d.createdAt ?? ''),
    ...(linkedQACount !== undefined
      ? { linkedQACount, questionCount: linkedQACount }
      : {}),
  };
}

export function serializeAnswer(doc: IAnswer | Record<string, unknown>) {
  const d = doc as Record<string, unknown>;
  const revisions = Array.isArray(d.revisions)
    ? d.revisions.map((rev: Record<string, unknown>, idx: number) => ({
        id: String(rev._id ?? `rev-${idx + 1}`),
        version: rev.version,
        editedBy: rev.editedBy,
        editedAt:
          rev.editedAt instanceof Date
            ? rev.editedAt.toISOString()
            : String(rev.editedAt ?? ''),
        summary: rev.summary,
      }))
    : [];

  return {
    id: String(d._id),
    sessionId: String(d.sessionId),
    categoryId: String(d.categoryId),
    question: d.question,
    answer: d.answer,
    startTimeSec: d.startTimeSec,
    endTimeSec: d.endTimeSec,
    startTime: d.startTimeSec,
    endTime: d.endTimeSec,
    status: d.status,
    isVerified: Boolean(d.isVerified),
    verifiedAt:
      d.verifiedAt instanceof Date
        ? d.verifiedAt.toISOString()
        : d.verifiedAt
          ? String(d.verifiedAt)
          : undefined,
    revisions,
    createdAt:
      d.createdAt instanceof Date
        ? d.createdAt.toISOString()
        : String(d.createdAt ?? ''),
    updatedAt:
      d.updatedAt instanceof Date
        ? d.updatedAt.toISOString()
        : String(d.updatedAt ?? ''),
  };
}

export function serializeSubmission(
  doc: ISubmission | Record<string, unknown>
) {
  const d = doc as Record<string, unknown>;
  const categoryId = d.categoryId ? String(d.categoryId) : undefined;
  return {
    id: String(d._id),
    referenceCode: d.referenceCode,
    name: d.name,
    address: d.address,
    ...(categoryId ? { categoryId, category: categoryId } : {}),
    question: d.question,
    phone: d.phone ?? undefined,
    email: d.email ?? undefined,
    status: d.status,
    internalNote: d.internalNote ?? '',
    submittedAt:
      d.submittedAt instanceof Date
        ? d.submittedAt.toISOString()
        : String(d.submittedAt ?? ''),
  };
}

export function serializePunyarjak(doc: IPunyarjak | Record<string, unknown>) {
  const d = doc as Record<string, unknown>;
  return {
    id: String(d._id),
    name: d.name,
    city: d.city,
    nameLocalized: d.nameLocalized,
    cityLocalized: d.cityLocalized,
    photoUrl: d.photoUrl ?? '',
    displayOrder: d.displayOrder ?? 0,
  };
}

export function serializeSiteSettings(
  doc: ISiteSettings | Record<string, unknown>
) {
  const d = doc as Record<string, unknown>;
  return {
    contactEmail: d.contactEmail,
    contactAddress: d.contactAddress,
    contactPhone: d.contactPhone,
    contactHours: d.contactHours,
    footerNote: d.footerNote,
  };
}
