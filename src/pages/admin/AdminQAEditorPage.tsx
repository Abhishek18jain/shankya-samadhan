import { useEffect, useRef, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bold,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  History,
  List,
  ListOrdered,
  Loader2,
  Save,
  Send,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api, ApiError } from '../../services/api';
import { FormattedText } from '../../components/FormattedText';
import { StatusBadge } from '../../components/StatusBadge';
import {
  formatDate,
  formatTimestamp,
  parseTimestampToSeconds,
} from '../../utils/format';
import type { Answer, Language, Submission } from '../../types';

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

interface QANewLocationState {
  fromSubmission?: Submission;
}

export function AdminQAEditorPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { language, pickText } = useLanguage();
  const {
    sessions,
    categories,
    adminProfile,
    getAnswerById,
    createAnswer,
    updateAnswer,
    isLoadingAdmin,
  } = useAdminData();

  const contextExisting = id ? getAnswerById(id) : undefined;
  const [fetchedExisting, setFetchedExisting] = useState<Answer | null>(null);
  const [isFetchingExisting, setIsFetchingExisting] = useState(false);

  useEffect(() => {
    if (!id || contextExisting) {
      setFetchedExisting(null);
      return;
    }
    let active = true;
    setIsFetchingExisting(true);
    api.admin
      .getAnswerById(id)
      .then((res) => {
        if (active) setFetchedExisting(res.answer);
      })
      .catch(() => {
        if (active) setFetchedExisting(null);
      })
      .finally(() => {
        if (active) setIsFetchingExisting(false);
      });
    return () => {
      active = false;
    };
  }, [id, contextExisting]);

  const existing =
    contextExisting ??
    (fetchedExisting?.id === id ? fetchedExisting : undefined);

  const routeState = (location.state as QANewLocationState | null) ?? null;
  const fromSubmission = routeState?.fromSubmission;
  const isHindiSubmission = Boolean(
    fromSubmission?.question && DEVANAGARI_REGEX.test(fromSubmission.question)
  );
  const prefillSessionId = searchParams.get('sessionId') ?? '';

  const [sessionId, setSessionId] = useState(
    existing?.sessionId ?? prefillSessionId ?? sessions[0]?.id ?? ''
  );
  const [categoryId, setCategoryId] = useState(
    existing?.categoryId ??
      fromSubmission?.category ??
      categories[0]?.id ??
      ''
  );
  const [activeTab, setActiveTab] = useState<Language>(
    fromSubmission ? (isHindiSubmission ? 'hi' : 'en') : language
  );
  const [questionEn, setQuestionEn] = useState(
    existing?.question.en ??
      (fromSubmission && !isHindiSubmission ? fromSubmission.question : '')
  );
  const [questionHi, setQuestionHi] = useState(
    existing?.question.hi ??
      (fromSubmission && isHindiSubmission ? fromSubmission.question : '')
  );
  const [answerEn, setAnswerEn] = useState(existing?.answer.en ?? '');
  const [answerHi, setAnswerHi] = useState(existing?.answer.hi ?? '');
  const [startStr, setStartStr] = useState(
    existing ? formatTimestamp(existing.startTime) : '00:00'
  );
  const [endStr, setEndStr] = useState(
    existing ? formatTimestamp(existing.endTime) : '02:00'
  );
  const [changeNote, setChangeNote] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning';
    message: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const answerTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!sessionId && sessions.length > 0) {
      setSessionId(prefillSessionId || sessions[0].id);
    }
  }, [sessionId, sessions, prefillSessionId]);

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(fromSubmission?.category || categories[0].id);
    }
  }, [categoryId, categories, fromSubmission?.category]);

  useEffect(() => {
    if (existing) {
      setSessionId(existing.sessionId);
      setCategoryId(existing.categoryId);
      setQuestionEn(existing.question.en);
      setQuestionHi(existing.question.hi);
      setAnswerEn(existing.answer.en);
      setAnswerHi(existing.answer.hi);
      setStartStr(formatTimestamp(existing.startTime));
      setEndStr(formatTimestamp(existing.endTime));
      setErrors({});
      setFeedback(null);
    } else if (!id) {
      // Reset cleanly when navigating from edit mode to new Q&A mode
      setSessionId(prefillSessionId || sessions[0]?.id || '');
      setCategoryId(fromSubmission?.category || categories[0]?.id || '');
      setActiveTab(fromSubmission ? (isHindiSubmission ? 'hi' : 'en') : language);
      setQuestionEn(
        fromSubmission && !isHindiSubmission ? fromSubmission.question : ''
      );
      setQuestionHi(
        fromSubmission && isHindiSubmission ? fromSubmission.question : ''
      );
      setAnswerEn('');
      setAnswerHi('');
      setStartStr('00:00');
      setEndStr('02:00');
      setChangeNote('');
      setErrors({});
      setFeedback(null);
    }
  }, [existing, id]);

  // Escape key & scroll lock for Preview Modal
  useEffect(() => {
    if (!previewOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewOpen]);

  if (isEditMode && !existing && (isLoadingAdmin || isFetchingExisting)) {
    return (
      <div className="mx-auto flex max-w-4xl justify-center px-4 py-14 sm:px-6">
        <div className="inline-flex items-center gap-2.5 rounded-lg border border-saffron/30 bg-surface px-5 py-3 text-sm font-medium text-brown">
          <Loader2
            className="h-4 w-4 animate-spin text-maroon"
            aria-hidden="true"
          />
          <span>
            {language === 'hi'
              ? 'प्रश्नोत्तर लोड हो रहा है...'
              : 'Loading Q&A entry...'}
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
            {language === 'hi'
              ? 'प्रश्नोत्तर उपलब्ध नहीं है'
              : 'Q&A Entry Not Found'}
          </h2>
          <Link
            to="/admin/drafts"
            className="mt-5 inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-5 py-2 text-sm font-semibold text-surface hover:bg-maroon/90"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'hi' ? 'प्रारूप संग्रह पर लौटें' : 'Back to Drafts'}
            </span>
          </Link>
        </div>
      </div>
    );
  }

  const enComplete = Boolean(questionEn.trim() && answerEn.trim());
  const hiComplete = Boolean(questionHi.trim() && answerHi.trim());
  const currentStatus = existing?.status ?? 'draft';

  const currentQuestion = activeTab === 'en' ? questionEn : questionHi;
  const currentAnswer = activeTab === 'en' ? answerEn : answerHi;

  const setCurrentQuestion = (val: string) => {
    if (activeTab === 'en') setQuestionEn(val);
    else setQuestionHi(val);
    setErrors((prev) => ({ ...prev, content: '' }));
  };

  const setCurrentAnswer = (val: string) => {
    if (activeTab === 'en') setAnswerEn(val);
    else setAnswerHi(val);
    setErrors((prev) => ({ ...prev, content: '' }));
  };

  const applyFormat = (kind: 'bold' | 'ul' | 'ol') => {
    const textarea = answerTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = currentAnswer;
    const selected = text.slice(start, end);

    let insertion = '';
    if (kind === 'bold') {
      insertion = `**${selected || (activeTab === 'hi' ? 'महत्वपूर्ण शब्द' : 'emphasized text')}**`;
    } else if (kind === 'ul') {
      const lines = (selected || (activeTab === 'hi' ? 'बिंदु' : 'List item')).split('\n');
      insertion = lines.map((line) => `- ${line}`).join('\n');
    } else {
      const lines = (selected || (activeTab === 'hi' ? 'प्रथम बिंदु' : 'First point')).split('\n');
      insertion = lines.map((line, idx) => `${idx + 1}. ${line}`).join('\n');
    }

    const updated = text.slice(0, start) + insertion + text.slice(end);
    setCurrentAnswer(updated);

    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursorPos = start + insertion.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const validateAndBuild = (targetStatus: 'draft' | 'published') => {
    const nextErrors: Record<string, string> = {};

    if (!sessionId) {
      nextErrors.sessionId =
        language === 'hi'
          ? 'कृपया एक संबद्ध सत्र चुनें।'
          : 'Please select a linked session.';
    }
    if (!categoryId) {
      nextErrors.categoryId =
        language === 'hi'
          ? 'कृपया एक श्रेणी चुनें।'
          : 'Please select a category.';
    }

    const startSec = parseTimestampToSeconds(startStr);
    const endSec = parseTimestampToSeconds(endStr);

    if (startSec === null) {
      nextErrors.startStr =
        language === 'hi'
          ? 'सही MM:SS प्रारूप दर्ज करें (उदा. 04:10)।'
          : 'Enter valid MM:SS format (e.g., 04:10).';
    }
    if (endSec === null) {
      nextErrors.endStr =
        language === 'hi'
          ? 'सही MM:SS प्रारूप दर्ज करें (उदा. 07:35)।'
          : 'Enter valid MM:SS format (e.g., 07:35).';
    }
    if (startSec !== null && endSec !== null && endSec <= startSec) {
      nextErrors.endStr =
        language === 'hi'
          ? 'समाप्ति समय आरंभ समय से अधिक होना चाहिए।'
          : 'End time must be greater than start time.';
    }

    if (targetStatus === 'published') {
      if (!enComplete || !hiComplete) {
        nextErrors.content =
          language === 'hi'
            ? 'प्रकाशन से पहले हिंदी और अंग्रेज़ी दोनों में प्रश्न एवं सत्यापित उत्तर भरना आवश्यक है।'
            : 'Both English and Hindi question & verified answer are required before publishing.';
      }
    } else if (!questionEn.trim() && !questionHi.trim()) {
      nextErrors.content =
        language === 'hi'
          ? 'प्रारूप सहेजने के लिए कम से कम एक भाषा में प्रश्न लिखें।'
          : 'Enter the question in at least one language to save a draft.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback(null);
      return null;
    }

    setErrors({});
    return {
      sessionId,
      categoryId,
      question: { en: questionEn.trim(), hi: questionHi.trim() },
      answer: { en: answerEn.trim(), hi: answerHi.trim() },
      startTime: startSec!,
      endTime: endSec!,
      status: targetStatus,
    };
  };

  const handleSave = async (targetStatus: 'draft' | 'published') => {
    if (isSaving) return;
    const payload = validateAndBuild(targetStatus);
    if (!payload) return;

    const note = changeNote.trim() || undefined;
    setIsSaving(true);

    try {
      if (isEditMode && id) {
        await updateAnswer(id, payload, adminProfile.displayName, note);
        setChangeNote('');
        setFeedback({
          type: 'success',
          message:
            targetStatus === 'published'
              ? language === 'hi'
                ? 'प्रश्नोत्तर सफलतापूर्वक प्रकाशित किया गया और संशोधन इतिहास में दर्ज हुआ।'
                : 'Q&A published successfully and logged in Revision History.'
              : language === 'hi'
                ? 'प्रारूप सफलतापूर्वक सहेजा गया और संशोधन इतिहास अद्यतन हुआ।'
                : 'Draft saved successfully and Revision History updated.',
        });
      } else {
        const created = await createAnswer(
          payload,
          adminProfile.displayName,
          note
        );
        setChangeNote('');
        navigate(`/admin/qa/${created.id}/edit`, { replace: true });
        setFeedback({
          type: 'success',
          message:
            targetStatus === 'published'
              ? language === 'hi'
                ? 'नया प्रश्नोत्तर प्रकाशित किया गया।'
                : 'New Q&A created and published.'
              : language === 'hi'
                ? 'नया प्रारूप सहेजा गया।'
                : 'New draft created and saved.',
        });
      }
    } catch (err) {
      setErrors({
        content:
          err instanceof ApiError
            ? err.message
            : 'Failed to save Q&A entry. Please try again.',
      });
      setFeedback(null);
    } finally {
      setIsSaving(false);
    }
  };

  const selectedSession = sessions.find((s) => s.id === sessionId);
  const selectedCategory = categories.find((c) => c.id === categoryId);
  const revisions = existing?.revisions ?? [];

  const inputClass = (hasErr?: boolean) =>
    `mt-1.5 block w-full rounded border bg-surface px-3.5 py-2.5 text-sm leading-normal text-brown placeholder:text-brown/45 focus:outline-none ${
      hasErr
        ? 'border-maroon focus:border-maroon'
        : 'border-saffron/40 focus:border-maroon'
    }`;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Top Context Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/drafts"
            className="font-semibold text-maroon hover:underline"
          >
            {language === 'hi' ? '← प्रारूप संग्रह' : '← Drafts & Queue'}
          </Link>
          {existing && (
            <>
              <span className="text-brown/45">/</span>
              <span className="font-['Inter'] text-xs font-bold text-brown uppercase">
                {existing.id}
              </span>
            </>
          )}
        </div>

        {fromSubmission && (
          <span className="rounded-full border border-saffron/45 bg-surface px-3 py-1 text-xs font-semibold text-brown">
            {language === 'hi'
              ? `जिज्ञासा से परिवर्तित: ${fromSubmission.referenceCode}`
              : `Prefilled from Submission: ${fromSubmission.referenceCode}`}
          </span>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-verified/35 bg-surface px-4 py-3 text-sm font-semibold text-verified"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback.message}</span>
        </div>
      )}

      {errors.content && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-maroon/40 bg-surface px-4 py-3 text-sm font-semibold text-maroon"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errors.content}</span>
        </div>
      )}

      {/* Two-Column Desktop Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Main Column (8 cols) */}
        <div className="space-y-6 rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7 lg:col-span-8">
          {/* Linked Session & Category Row */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="qa-session"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi' ? 'संबद्ध सत्र' : 'Linked Session'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <select
                id="qa-session"
                value={sessionId}
                onChange={(e) => {
                  setSessionId(e.target.value);
                  setErrors((prev) => ({ ...prev, sessionId: '' }));
                }}
                className={inputClass(Boolean(errors.sessionId))}
              >
                <option value="">
                  {language === 'hi' ? 'सत्र चुनें' : 'Select a session'}
                </option>
                {sessions.map((ses) => (
                  <option key={ses.id} value={ses.id}>
                    {ses.code} — {pickText(ses.title)}
                  </option>
                ))}
              </select>
              {errors.sessionId && (
                <p role="alert" className="mt-1 text-xs font-medium text-maroon">
                  {errors.sessionId}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="qa-category"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi' ? 'श्रेणी' : 'Category'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <select
                id="qa-category"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setErrors((prev) => ({ ...prev, categoryId: '' }));
                }}
                className={inputClass(Boolean(errors.categoryId))}
              >
                <option value="">
                  {language === 'hi' ? 'श्रेणी चुनें' : 'Select a category'}
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {pickText(cat.name)}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p role="alert" className="mt-1 text-xs font-medium text-maroon">
                  {errors.categoryId}
                </p>
              )}
            </div>
          </div>

          {/* Language Tabs with Live Completion Checkmarks */}
          <div className="border-t border-brown/10 pt-5">
            <div
              role="tablist"
              aria-label="Content language tabs"
              className="flex flex-wrap gap-2 border-b border-saffron/30 pb-3"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'en'}
                onClick={() => setActiveTab('en')}
                className={`inline-flex items-center gap-2 rounded border px-4 py-2 text-xs font-semibold transition-colors font-['Inter'] sm:text-sm ${
                  activeTab === 'en'
                    ? 'border-maroon bg-maroon text-surface'
                    : 'border-saffron/40 bg-cream text-brown hover:border-maroon'
                }`}
              >
                <span>English Content</span>
                {enComplete ? (
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
                      activeTab === 'en'
                        ? 'bg-surface text-verified'
                        : 'bg-verified/15 text-verified'
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : (
                  <span
                    className={`text-[11px] ${
                      activeTab === 'en' ? 'text-surface/80' : 'text-saffron'
                    }`}
                  >
                    •
                  </span>
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'hi'}
                onClick={() => setActiveTab('hi')}
                className={`inline-flex items-center gap-2 rounded border px-4 py-2 text-xs font-semibold transition-colors font-['Noto_Sans_Devanagari'] sm:text-sm ${
                  activeTab === 'hi'
                    ? 'border-maroon bg-maroon text-surface'
                    : 'border-saffron/40 bg-cream text-brown hover:border-maroon'
                }`}
              >
                <span>हिंदी सामग्री</span>
                {hiComplete ? (
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
                      activeTab === 'hi'
                        ? 'bg-surface text-verified'
                        : 'bg-verified/15 text-verified'
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                ) : (
                  <span
                    className={`text-[11px] ${
                      activeTab === 'hi' ? 'text-surface/80' : 'text-saffron'
                    }`}
                  >
                    •
                  </span>
                )}
              </button>
            </div>

            {/* Active Tab Fields: Question & Verified Answer with Toolbar */}
            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="qa-question-input"
                  className="block text-sm font-semibold text-brown"
                >
                  {activeTab === 'hi'
                    ? 'मूल प्रश्न (हिंदी)'
                    : 'Original Question (English)'}
                </label>
                <input
                  id="qa-question-input"
                  type="text"
                  value={currentQuestion}
                  onChange={(e) => setCurrentQuestion(e.target.value)}
                  placeholder={
                    activeTab === 'hi'
                      ? 'सत्र में पूछा गया प्रश्न हिंदी में दर्ज करें...'
                      : 'Enter the question asked during the session in English...'
                  }
                  className={`${inputClass(false)} ${
                    activeTab === 'hi'
                      ? "font-['Noto_Sans_Devanagari']"
                      : "font-['Inter']"
                  }`}
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="qa-answer-textarea"
                    className="block text-sm font-semibold text-brown"
                  >
                    {activeTab === 'hi'
                      ? 'सत्यापित लिखित उत्तर (हिंदी)'
                      : 'Verified Written Answer (English)'}
                  </label>

                  {/* Simple Formatting Toolbar */}
                  <div
                    role="toolbar"
                    aria-label="Text formatting"
                    className="inline-flex items-center gap-1 rounded border border-saffron/35 bg-cream p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => applyFormat('bold')}
                      title="Bold"
                      aria-label="Bold"
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-brown transition-colors hover:bg-surface hover:text-maroon"
                    >
                      <Bold className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormat('ul')}
                      title="Bulleted list"
                      aria-label="Bulleted list"
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-brown transition-colors hover:bg-surface hover:text-maroon"
                    >
                      <List className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFormat('ol')}
                      title="Numbered list"
                      aria-label="Numbered list"
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-brown transition-colors hover:bg-surface hover:text-maroon"
                    >
                      <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <textarea
                  ref={answerTextareaRef}
                  id="qa-answer-textarea"
                  rows={7}
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder={
                    activeTab === 'hi'
                      ? 'संपादकीय रूप से सत्यापित उत्तर यहाँ लिखें...'
                      : 'Write the editorially verified answer here...'
                  }
                  className={`${inputClass(false)} leading-[1.7] ${
                    activeTab === 'hi'
                      ? "font-['Noto_Sans_Devanagari']"
                      : "font-['Inter']"
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Exact Video Start & End Timestamps */}
          <div className="grid grid-cols-1 gap-5 border-t border-brown/10 pt-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="qa-start-time"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi'
                  ? 'वीडियो आरंभ समय (MM:SS)'
                  : 'Video Start (MM:SS)'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <input
                id="qa-start-time"
                type="text"
                value={startStr}
                onChange={(e) => {
                  setStartStr(e.target.value);
                  setErrors((prev) => ({ ...prev, startStr: '' }));
                }}
                placeholder="04:10"
                className={`${inputClass(Boolean(errors.startStr))} font-['Inter']`}
              />
              {errors.startStr && (
                <p role="alert" className="mt-1 text-xs font-medium text-maroon">
                  {errors.startStr}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="qa-end-time"
                className="block text-sm font-semibold text-brown"
              >
                {language === 'hi'
                  ? 'वीडियो समाप्ति समय (MM:SS)'
                  : 'Video End (MM:SS)'}{' '}
                <span className="text-maroon">*</span>
              </label>
              <input
                id="qa-end-time"
                type="text"
                value={endStr}
                onChange={(e) => {
                  setEndStr(e.target.value);
                  setErrors((prev) => ({ ...prev, endStr: '' }));
                }}
                placeholder="07:35"
                className={`${inputClass(Boolean(errors.endStr))} font-['Inter']`}
              />
              {errors.endStr && (
                <p role="alert" className="mt-1 text-xs font-medium text-maroon">
                  {errors.endStr}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar (4 cols) */}
        <aside className="space-y-5 lg:col-span-4">
          {/* Status Card */}
          <div className="rounded-lg border border-saffron/30 bg-surface p-5">
            <div className="flex items-center justify-between border-b border-brown/10 pb-3.5">
              <h2 className="text-sm font-bold text-maroon">
                {language === 'hi' ? 'प्रकाशन नियंत्रण' : 'Publication Status'}
              </h2>
              <StatusBadge status={currentStatus} />
            </div>

            {/* Bilingual Completeness Summary */}
            <div className="mt-4 flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                  hiComplete
                    ? 'border-verified/35 bg-verified/10 text-verified'
                    : 'border-maroon/30 bg-cream text-maroon'
                }`}
              >
                HI {hiComplete ? '✓' : '✕'}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold ${
                  enComplete
                    ? 'border-verified/35 bg-verified/10 text-verified'
                    : 'border-maroon/30 bg-cream text-maroon'
                }`}
              >
                EN {enComplete ? '✓' : '✕'}
              </span>
            </div>

            {/* Optional Change Summary for Revision History */}
            <div className="mt-4">
              <label
                htmlFor="qa-revision-note"
                className="block text-xs font-semibold text-brown/80"
              >
                {language === 'hi'
                  ? 'संशोधन टिप्पणी (वैकल्पिक)'
                  : 'Revision Note (Optional)'}
              </label>
              <input
                id="qa-revision-note"
                type="text"
                value={changeNote}
                onChange={(e) => setChangeNote(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'उदा. समय-चिह्न व हिंदी पाठ सत्यापित'
                    : 'e.g., Verified timestamps and wording'
                }
                className="mt-1 block w-full rounded border border-saffron/35 bg-cream/60 px-3 py-2 text-xs text-brown placeholder:text-brown/45 focus:border-maroon focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="mt-5 space-y-2.5">
              {currentStatus === 'published' ? (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSave('draft')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded border border-maroon bg-maroon px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:opacity-60"
                >
                  <span>
                    {language === 'hi'
                      ? 'अप्रकाशित करें (प्रारूप)'
                      : 'Unpublish to Draft'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => void handleSave('published')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded border border-maroon bg-maroon px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {language === 'hi' ? 'प्रकाशित करें' : 'Publish'}
                  </span>
                </button>
              )}

              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSave('draft')}
                className="inline-flex w-full items-center justify-center gap-2 rounded border border-brown/35 bg-surface px-4 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>
                  {language === 'hi' ? 'प्रारूप सहेजें' : 'Save Draft'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-saffron/55 bg-cream px-4 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
              >
                <span>
                  {language === 'hi'
                    ? 'सार्वजनिक पृष्ठ पूर्वावलोकन ↗'
                    : 'Preview Public Page ↗'}
                </span>
              </button>
            </div>
          </div>

          {/* Revision History Card */}
          <div className="rounded-lg border border-saffron/30 bg-surface p-5">
            <div className="flex items-center gap-2 border-b border-brown/10 pb-3">
              <History className="h-4 w-4 text-saffron" aria-hidden="true" />
              <h2 className="text-sm font-bold text-maroon">
                {language === 'hi' ? 'संशोधन इतिहास' : 'Revision History'}
              </h2>
            </div>

            {revisions.length === 0 ? (
              <p className="mt-3 text-xs text-brown/70">
                {language === 'hi'
                  ? 'प्रविष्टि सहेजे जाने पर संशोधन इतिहास यहाँ स्वतः जुड़ जाएगा।'
                  : 'Revisions will appear here automatically once saved or published.'}
              </p>
            ) : (
              <ol className="mt-4 space-y-4 border-l border-saffron/45 pl-4">
                {revisions.map((rev) => (
                  <li key={rev.id} className="relative text-xs">
                    <span
                      aria-hidden="true"
                      className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full border border-maroon bg-surface"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="font-['Inter'] font-bold text-maroon">
                        v{rev.version} • {rev.editedBy}
                      </span>
                      <span className="text-[11px] text-brown/65">
                        {formatDate(rev.editedAt, language)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-brown/80">{rev.summary}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>

      {/* Public Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brown/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Public Page Preview"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-saffron/40 bg-cream p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-saffron/30 pb-3">
              <h3 className="text-sm font-bold text-maroon">
                {language === 'hi'
                  ? 'सार्वजनिक पृष्ठ पूर्वावलोकन'
                  : 'Public Page Preview'}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-saffron/40 bg-surface text-brown hover:text-maroon"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 rounded-lg border border-saffron/30 bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {selectedCategory && (
                  <span className="rounded-full border border-saffron/40 bg-cream px-2.5 py-0.5 font-medium text-brown">
                    {pickText(selectedCategory.name)}
                  </span>
                )}
                <StatusBadge status={currentStatus} />
                <span className="inline-flex items-center gap-1 rounded border border-saffron/35 bg-cream px-2 py-0.5 font-['Inter'] font-semibold text-maroon">
                  <Clock className="h-3 w-3 text-saffron" aria-hidden="true" />
                  {startStr} – {endStr}
                </span>
              </div>

              <h4 className="mt-4 text-xl font-bold text-maroon leading-[1.55]">
                {(activeTab === 'hi' ? questionHi : questionEn) ||
                  questionEn ||
                  questionHi ||
                  '(Untitled Question)'}
              </h4>

              {selectedSession && (
                <p className="mt-1 text-xs text-brown/70">
                  {selectedSession.code} — {pickText(selectedSession.title)}
                </p>
              )}

              <div className="mt-4 border-t border-brown/10 pt-4 text-sm leading-[1.7] text-brown">
                <FormattedText
                  text={
                    (activeTab === 'hi' ? answerHi : answerEn) ||
                    answerEn ||
                    answerHi ||
                    '(No written answer entered yet.)'
                  }
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
              {existing && existing.status === 'published' && (
                <Link
                  to={`/samadhan/${existing.id}`}
                  className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface hover:bg-maroon/90"
                >
                  <span>
                    {language === 'hi' ? 'लाइव पृष्ठ खोलें' : 'Open Live Page'}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded border border-brown/30 bg-surface px-4 py-2 text-xs font-semibold text-brown hover:border-maroon hover:text-maroon"
              >
                {language === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
