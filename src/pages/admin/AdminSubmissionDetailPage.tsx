import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FilePlus2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Printer,
  Save,
  Tag,
  User,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api, ApiError } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';
import type { Submission, SubmissionStatus } from '../../types';

const SUBMISSION_STATUS_OPTIONS: SubmissionStatus[] = [
  'pending',
  'reviewed',
  'shortlisted',
  'answered',
  'archived',
];

export function AdminSubmissionDetailPage() {
  const { id } = useParams();
  const { language, t, pickText } = useLanguage();
  const {
    categories,
    getSubmissionById,
    updateSubmission,
    updateSubmissionNote,
  } = useAdminData();
  const navigate = useNavigate();

  const contextSubmission = id ? getSubmissionById(id) : undefined;
  const [fetchedSubmission, setFetchedSubmission] = useState<Submission | null>(
    null
  );
  const [isLoadingSubmission, setIsLoadingSubmission] = useState(false);

  useEffect(() => {
    if (!id || contextSubmission) {
      setFetchedSubmission(null);
      return;
    }
    let active = true;
    setIsLoadingSubmission(true);
    api.admin
      .getSubmissionById(id)
      .then((res) => {
        if (active) setFetchedSubmission(res.submission);
      })
      .catch(() => {
        if (active) setFetchedSubmission(null);
      })
      .finally(() => {
        if (active) setIsLoadingSubmission(false);
      });
    return () => {
      active = false;
    };
  }, [id, contextSubmission]);

  const submission = contextSubmission ?? fetchedSubmission ?? undefined;
  const category = submission?.category
    ? categories.find((c) => c.id === submission.category)
    : undefined;

  const [noteText, setNoteText] = useState(submission?.internalNote ?? '');
  const [noteSaved, setNoteSaved] = useState(false);
  const [reviewedConfirmation, setReviewedConfirmation] = useState(false);
  const [actionError, setActionError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setNoteText(submission?.internalNote ?? '');
    setNoteSaved(false);
    setReviewedConfirmation(false);
  }, [submission?.id]);

  if (!submission && isLoadingSubmission) {
    return (
      <div className="mx-auto flex max-w-4xl justify-center px-4 py-14 sm:px-6">
        <div className="inline-flex items-center gap-2.5 rounded-lg border border-saffron/30 bg-surface px-5 py-3 text-sm font-medium text-brown">
          <Loader2
            className="h-4 w-4 animate-spin text-maroon"
            aria-hidden="true"
          />
          <span>{t.samadhan.loadingLabel}</span>
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
          <h2 className="text-xl font-bold text-maroon">
            {t.admin.submissionDetail.notFoundTitle}
          </h2>
          <p className="mt-2 text-sm text-brown/80">
            {t.admin.submissionDetail.notFoundDescription}
          </p>
          <Link
            to="/admin/submissions"
            className="mt-6 inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-5 py-2 text-sm font-semibold text-surface hover:bg-maroon/90"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.submissionDetail.backToList.replace(/^←\s*/, '')}</span>
          </Link>
        </div>
      </div>
    );
  }

  const submittedDateTime = `${formatDate(submission.submittedAt, language)} • ${new Date(
    submission.submittedAt
  ).toLocaleTimeString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;

  const handleSaveNote = async () => {
    setActionError('');
    setIsSaving(true);
    try {
      await updateSubmissionNote(submission.id, noteText);
      if (fetchedSubmission) {
        setFetchedSubmission((prev) =>
          prev ? { ...prev, internalNote: noteText } : prev
        );
      }
      setNoteSaved(true);
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : 'Failed to save internal note.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (nextStatus: SubmissionStatus) => {
    setActionError('');
    setIsSaving(true);
    try {
      const updated = await updateSubmission(submission.id, {
        internalNote: noteText,
        status: nextStatus,
      });
      if (fetchedSubmission) {
        setFetchedSubmission(updated);
      }
      setReviewedConfirmation(nextStatus === 'reviewed');
      setNoteSaved(true);
    } catch (err) {
      setActionError(
        err instanceof ApiError
          ? err.message
          : 'Failed to update submission status.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkAsReviewed = async () => {
    await handleStatusChange('reviewed');
  };

  const handleConvertToDraft = () => {
    navigate('/admin/qa/new', {
      state: {
        fromSubmission: {
          ...submission,
          internalNote: noteText,
        },
      },
    });
  };

  const isReviewed = submission.status === 'reviewed';

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Top Breadcrumb, Status Pill & Submitted Date/Time */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            to="/admin/submissions"
            className="font-semibold text-maroon hover:underline"
          >
            {t.admin.submissionDetail.backToList}
          </Link>
          <span className="text-brown/45">/</span>
          <span className="font-['Inter'] font-bold text-brown">
            {submission.referenceCode}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={submission.status} />
          <span className="inline-flex items-center gap-1.5 text-xs text-brown/75">
            <Calendar className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
            <span>
              {t.admin.submissionDetail.submittedOn}: {submittedDateTime}
            </span>
          </span>
        </div>
      </div>

      {/* Status Confirmation Banner */}
      {reviewedConfirmation && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-verified/35 bg-surface px-4 py-3 text-sm font-semibold text-verified"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.admin.submissionDetail.markedReviewedBanner}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-maroon/40 bg-surface px-4 py-3 text-sm font-semibold text-maroon"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Structured White Detail Card */}
      <section className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7">
        {/* Submitter Metadata Grid */}
        <dl className="grid grid-cols-1 gap-4 border-b border-brown/10 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded border border-brown/10 bg-cream/55 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-brown/70">
              <User className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              <span>{t.admin.submissionDetail.submitterName}</span>
            </dt>
            <dd className="mt-1 text-sm font-bold text-brown">
              {submission.name}
            </dd>
          </div>

          <div className="rounded border border-brown/10 bg-cream/55 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-brown/70">
              <MapPin className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              <span>{t.admin.submissionDetail.addressCity}</span>
            </dt>
            <dd className="mt-1 text-sm font-semibold text-brown">
              {submission.address}
            </dd>
          </div>

          {category && (
            <div className="rounded border border-brown/10 bg-cream/55 p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-brown/70">
                <Tag className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
                <span>{t.admin.submissionDetail.category}</span>
              </dt>
              <dd className="mt-1 text-sm font-semibold text-maroon">
                {pickText(category.name)}
              </dd>
            </div>
          )}

          <div className="rounded border border-brown/10 bg-cream/55 p-3.5">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-brown/70">
              <Phone className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              <span>{t.admin.submissionDetail.phone}</span>
            </dt>
            <dd className="mt-1 font-['Inter'] text-sm font-medium text-brown">
              {submission.phone || (
                <span className="text-brown/50">
                  {t.admin.submissionDetail.notProvided}
                </span>
              )}
            </dd>
          </div>

          <div className="rounded border border-brown/10 bg-cream/55 p-3.5 sm:col-span-2">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-brown/70">
              <Mail className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              <span>{t.admin.submissionDetail.email}</span>
            </dt>
            <dd className="mt-1 break-all font-['Inter'] text-sm font-medium text-brown">
              {submission.email || (
                <span className="text-brown/50">
                  {t.admin.submissionDetail.notProvided}
                </span>
              )}
            </dd>
          </div>
        </dl>

        {/* Full Question Text Reading Box */}
        <div className="mt-6">
          <h2 className="text-sm font-bold text-maroon">
            {t.admin.submissionDetail.fullQuestionHeading}
          </h2>
          <div className="mt-2.5 rounded-lg border border-saffron/35 bg-cream/70 p-5 text-base leading-[1.7] text-brown">
            {submission.question}
          </div>
        </div>

        {/* Optional Internal Editorial Note */}
        <div className="mt-6 border-t border-brown/10 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="internal-editorial-note"
              className="block text-sm font-semibold text-brown"
            >
              {t.admin.submissionDetail.internalNoteLabel}
            </label>
            {noteSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-verified">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.admin.submissionDetail.noteSavedMessage}</span>
              </span>
            )}
          </div>
          <textarea
            id="internal-editorial-note"
            rows={3}
            value={noteText}
            onChange={(e) => {
              setNoteText(e.target.value);
              setNoteSaved(false);
            }}
            placeholder={t.admin.submissionDetail.internalNotePlaceholder}
            className="mt-2 block w-full rounded border border-saffron/40 bg-surface px-3.5 py-2.5 text-sm leading-normal text-brown placeholder:text-brown/45 focus:border-maroon focus:outline-none"
          />
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSaveNote()}
              className="inline-flex items-center gap-1.5 rounded border border-brown/25 bg-cream px-3 py-1.5 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.submissionDetail.saveNoteButton}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <div className="flex flex-col gap-3 rounded-lg border border-saffron/30 bg-surface p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            to={`/admin/submissions/print?ids=${encodeURIComponent(
              submission.id
            )}`}
            className="inline-flex items-center justify-center gap-2 rounded border border-brown/35 bg-surface px-4 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.submissionDetail.printButton}</span>
          </Link>

          <button
            type="button"
            onClick={handleConvertToDraft}
            className="inline-flex items-center justify-center gap-2 rounded border border-saffron bg-surface px-4 py-2.5 text-sm font-semibold text-brown transition-colors hover:bg-cream hover:text-maroon"
          >
            <FilePlus2 className="h-4 w-4 text-saffron" aria-hidden="true" />
            <span>{t.admin.submissionDetail.convertToDraftButton}</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="submission-status-select">
            {t.admin.submissions.colStatus}
          </label>
          <select
            id="submission-status-select"
            value={submission.status}
            disabled={isSaving}
            onChange={(e) =>
              void handleStatusChange(e.target.value as SubmissionStatus)
            }
            className="rounded border border-saffron/45 bg-cream px-3 py-2.5 text-sm font-semibold text-brown focus:border-maroon focus:bg-surface focus:outline-none disabled:opacity-60"
          >
            {SUBMISSION_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {t.admin.statuses[st]}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleMarkAsReviewed()}
            className={`inline-flex items-center justify-center gap-2 rounded border px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
              isReviewed
                ? 'border-verified bg-verified text-surface hover:bg-verified/90'
                : 'border-maroon bg-maroon text-surface hover:bg-maroon/90'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {isReviewed
                ? t.admin.submissionDetail.alreadyReviewedButton
                : t.admin.submissionDetail.markReviewedButton}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
