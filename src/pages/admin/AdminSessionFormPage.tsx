import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2, Save } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api, ApiError } from '../../services/api';
import { YouTubeThumbnailPreview } from '../../components/YouTubeThumbnailPreview';
import { parseYouTubeVideoId } from '../../utils/format';
import type { Session, SessionStatus } from '../../types';

const MIN_SESSION_DATE = '2026-10-01';

export function AdminSessionFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const { language } = useLanguage();
  const { getSessionById, createSession, updateSession, isLoadingAdmin } =
    useAdminData();
  const navigate = useNavigate();

  const contextSession = id ? getSessionById(id) : undefined;
  const [fetchedSession, setFetchedSession] = useState<Session | null>(null);
  const [isFetchingExisting, setIsFetchingExisting] = useState(false);

  useEffect(() => {
    if (!id || contextSession) {
      setFetchedSession(null);
      return;
    }
    let active = true;
    setIsFetchingExisting(true);
    api.admin
      .getSessionById(id)
      .then((res) => {
        if (active) setFetchedSession(res.session);
      })
      .catch(() => {
        if (active) setFetchedSession(null);
      })
      .finally(() => {
        if (active) setIsFetchingExisting(false);
      });
    return () => {
      active = false;
    };
  }, [id, contextSession]);

  const existing =
    contextSession ??
    (fetchedSession?.id === id ? fetchedSession : undefined);

  const [titleEn, setTitleEn] = useState(existing?.title.en ?? '');
  const [titleHi, setTitleHi] = useState(existing?.title.hi ?? '');
  const [date, setDate] = useState(existing?.date ?? '2026-10-15');
  const [status, setStatus] = useState<SessionStatus>(
    existing?.status ?? 'draft'
  );
  const [youtubeUrl, setYoutubeUrl] = useState(existing?.youtubeUrl ?? '');
  const [description, setDescription] = useState(
    existing?.description ?? existing?.notes?.en ?? ''
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setTitleEn(existing.title.en);
      setTitleHi(existing.title.hi);
      setDate(existing.date);
      setStatus(existing.status);
      setYoutubeUrl(existing.youtubeUrl);
      setDescription(existing.description ?? existing.notes?.en ?? '');
      setErrors({});
      setServerError('');
    } else if (!id) {
      // Reset cleanly when transitioning from edit mode to new session mode
      setTitleEn('');
      setTitleHi('');
      setDate('2026-10-15');
      setStatus('draft');
      setYoutubeUrl('');
      setDescription('');
      setErrors({});
      setServerError('');
    }
  }, [existing, id]);

  if (isEditMode && !existing && (isLoadingAdmin || isFetchingExisting)) {
    return (
      <div className="mx-auto flex max-w-4xl justify-center px-4 py-14 sm:px-6">
        <div className="inline-flex items-center gap-2.5 rounded-lg border border-saffron/30 bg-surface px-5 py-3 text-sm font-medium text-brown">
          <Loader2
            className="h-4 w-4 animate-spin text-maroon"
            aria-hidden="true"
          />
          <span>
            {language === 'hi' ? 'सत्र लोड हो रहा है...' : 'Loading session...'}
          </span>
        </div>
      </div>
    );
  }

  if (isEditMode && !existing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
          <h2 className="text-xl font-bold text-maroon">
            {language === 'hi' ? 'सत्र उपलब्ध नहीं है' : 'Session Not Found'}
          </h2>
          <Link
            to="/admin/sessions"
            className="mt-5 inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-5 py-2 text-sm font-semibold text-surface hover:bg-maroon/90"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'hi' ? 'सत्र सूची पर लौटें' : 'Back to Sessions'}
            </span>
          </Link>
        </div>
      </div>
    );
  }

  const parsedVideoId = parseYouTubeVideoId(youtubeUrl);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const nextErrors: Record<string, string> = {};

    if (!titleEn.trim()) {
      nextErrors.titleEn =
        language === 'hi'
          ? 'कृपया अंग्रेज़ी सत्र शीर्षक दर्ज करें।'
          : 'Please enter the Session Title in English.';
    }
    if (!titleHi.trim()) {
      nextErrors.titleHi =
        language === 'hi'
          ? 'कृपया हिंदी सत्र शीर्षक दर्ज करें।'
          : 'Please enter the Session Title in Hindi.';
    }
    if (!date) {
      nextErrors.date =
        language === 'hi'
          ? 'कृपया सत्र तिथि चुनें।'
          : 'Please choose a session date.';
    } else if (date < MIN_SESSION_DATE) {
      nextErrors.date =
        language === 'hi'
          ? 'सत्र तिथि अक्टूबर 2026 (2026-10-01) या उसके बाद की होनी चाहिए।'
          : 'Session date must be October 2026 (2026-10-01) or later.';
    }

    if (!youtubeUrl.trim()) {
      nextErrors.youtubeUrl =
        language === 'hi'
          ? 'कृपया यूट्यूब वीडियो URL दर्ज करें।'
          : 'Please enter a YouTube Video URL.';
    } else if (!parsedVideoId) {
      nextErrors.youtubeUrl =
        language === 'hi'
          ? 'कृपया मान्य यूट्यूब URL (watch?v= या youtu.be/) दर्ज करें।'
          : 'Please enter a valid YouTube URL (e.g., youtube.com/watch?v=... or youtu.be/...).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      title: {
        en: titleEn.trim(),
        hi: titleHi.trim(),
      },
      date,
      status,
      youtubeUrl: youtubeUrl.trim(),
      youtubeVideoId: parsedVideoId!,
      description: description.trim(),
    };

    setErrors({});
    setServerError('');
    setIsSaving(true);

    try {
      if (isEditMode && id) {
        await updateSession(id, payload);
        navigate(`/admin/sessions/${id}`);
      } else {
        const created = await createSession(payload);
        navigate(`/admin/sessions/${created.id}`);
      }
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : 'Failed to save session. Please check your inputs and try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const fieldClass = (hasError?: boolean) =>
    `mt-1.5 block w-full rounded border bg-surface px-3.5 py-2.5 text-sm leading-normal text-brown placeholder:text-brown/45 focus:outline-none ${
      hasError
        ? 'border-maroon focus:border-maroon'
        : 'border-saffron/40 focus:border-maroon'
    }`;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mb-4 text-sm">
        <Link
          to={isEditMode && id ? `/admin/sessions/${id}` : '/admin/sessions'}
          className="font-semibold text-maroon hover:underline"
        >
          {language === 'hi' ? '← सत्र सूची पर लौटें' : '← Back to Sessions'}
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-8"
      >
        <div className="border-b border-brown/10 pb-5">
          <h2 className="text-xl font-bold text-maroon sm:text-2xl">
            {isEditMode
              ? language === 'hi'
                ? 'सत्र संपादित करें'
                : 'Edit Session'
              : language === 'hi'
                ? 'नया सत्र बनाएँ'
                : 'Create New Session'}
          </h2>
          <p className="mt-1 text-sm text-brown/75">
            {language === 'hi'
              ? 'अक्टूबर 2026 से आयोजित सत्र का द्विभाषी विवरण एवं यूट्यूब लिंक दर्ज करें।'
              : 'Enter bilingual session metadata and YouTube recording URL (October 2026 onward).'}
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 rounded border border-maroon/40 bg-cream px-4 py-3 text-xs font-semibold text-maroon"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <div className="mt-6 space-y-6">
          {/* Side-by-side Bilingual Titles */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="session-title-en"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi'
                  ? 'सत्र शीर्षक (अंग्रेज़ी)'
                  : 'Session Title (English)'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <input
                id="session-title-en"
                type="text"
                value={titleEn}
                onChange={(e) => {
                  setTitleEn(e.target.value);
                  setErrors((prev) => ({ ...prev, titleEn: '' }));
                }}
                placeholder="e.g., October 2026 — Session 05"
                className={`${fieldClass(Boolean(errors.titleEn))} font-['Inter']`}
              />
              {errors.titleEn && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-maroon">
                  {errors.titleEn}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="session-title-hi"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi'
                  ? 'सत्र शीर्षक (हिंदी)'
                  : 'Session Title (Hindi)'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <input
                id="session-title-hi"
                type="text"
                value={titleHi}
                onChange={(e) => {
                  setTitleHi(e.target.value);
                  setErrors((prev) => ({ ...prev, titleHi: '' }));
                }}
                placeholder="उदा. अक्टूबर 2026 — पंचम सत्र"
                className={`${fieldClass(Boolean(errors.titleHi))} font-['Noto_Sans_Devanagari']`}
              />
              {errors.titleHi && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-maroon">
                  {errors.titleHi}
                </p>
              )}
            </div>
          </div>

          {/* Session Date & Publication Status */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="session-date"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi' ? 'सत्र तिथि' : 'Session Date'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <input
                id="session-date"
                type="date"
                min={MIN_SESSION_DATE}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors((prev) => ({ ...prev, date: '' }));
                }}
                className={`${fieldClass(Boolean(errors.date))} font-['Inter']`}
              />
              <p className="mt-1.5 text-xs text-brown/65">
                {language === 'hi'
                  ? 'संग्रह नियम: केवल अक्टूबर 2026 (01/10/2026) या उसके बाद की तिथियाँ मान्य हैं।'
                  : 'Archive policy: Only sessions dated October 2026 (2026-10-01) onward are permitted.'}
              </p>
              {errors.date && (
                <p role="alert" className="mt-1 text-xs font-medium text-maroon">
                  {errors.date}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="session-status"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi' ? 'प्रकाशन स्थिति' : 'Publication Status'}
              </label>
              <select
                id="session-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as SessionStatus)}
                className={fieldClass(false)}
              >
                <option value="draft">
                  {language === 'hi' ? 'प्रारूप (Draft)' : 'Draft'}
                </option>
                <option value="published">
                  {language === 'hi' ? 'प्रकाशित (Published)' : 'Published'}
                </option>
              </select>
            </div>
          </div>

          {/* YouTube Video URL + Live 16:9 Thumbnail Preview Card */}
          <div className="grid grid-cols-1 gap-5 border-t border-brown/10 pt-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <label
                htmlFor="session-youtube-url"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi' ? 'यूट्यूब वीडियो URL' : 'YouTube Video URL'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <input
                id="session-youtube-url"
                type="url"
                value={youtubeUrl}
                onChange={(e) => {
                  setYoutubeUrl(e.target.value);
                  setErrors((prev) => ({ ...prev, youtubeUrl: '' }));
                }}
                placeholder="https://www.youtube.com/watch?v=..."
                className={`${fieldClass(Boolean(errors.youtubeUrl))} font-['Inter']`}
              />
              <p className="mt-1.5 text-xs text-brown/65">
                {parsedVideoId
                  ? language === 'hi'
                    ? `पहचानी गई वीडियो आईडी: ${parsedVideoId}`
                    : `Parsed YouTube Video ID: ${parsedVideoId}`
                  : language === 'hi'
                    ? 'youtube.com/watch?v=... या youtu.be/... लिंक पेस्ट करें।'
                    : 'Paste a youtube.com/watch?v=... or youtu.be/... link for live preview.'}
              </p>
              {errors.youtubeUrl && (
                <p role="alert" className="mt-1 text-xs font-medium text-maroon">
                  {errors.youtubeUrl}
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-brown/70">
                {language === 'hi'
                  ? 'लाइव 16:9 थंबनेल पूर्वावलोकन'
                  : 'Live 16:9 Thumbnail Preview'}
              </p>
              <YouTubeThumbnailPreview
                videoId={parsedVideoId}
                title={titleEn || titleHi}
              />
            </div>
          </div>

          {/* Session Description */}
          <div>
            <label
              htmlFor="session-description"
              className="block text-sm font-semibold text-brown"
            >
              {language === 'hi' ? 'सत्र विवरण' : 'Session Description'}
            </label>
            <textarea
              id="session-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'सत्र के विषय, स्थान या संपादकीय संदर्भ का संक्षिप्त विवरण...'
                  : 'Brief editorial context, venue notes, or overview for this session...'
              }
              className={fieldClass(false)}
            />
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-brown/10 pt-5 sm:flex-row">
          <Link
            to={isEditMode && id ? `/admin/sessions/${id}` : '/admin/sessions'}
            className="inline-flex items-center justify-center rounded border border-brown/30 bg-surface px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
          >
            {language === 'hi' ? 'रद्द करें' : 'Cancel'}
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded border border-maroon bg-maroon px-6 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:opacity-65"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {language === 'hi' ? 'सत्र सहेजें' : 'Save Session'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
