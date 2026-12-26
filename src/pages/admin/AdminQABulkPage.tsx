import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { ApiError } from '../../services/api';
import { parseTimestampToSeconds } from '../../utils/format';

interface BulkRow {
  rowKey: string;
  expanded: boolean;
  questionEn: string;
  questionHi: string;
  categoryId: string;
  startStr: string;
  endStr: string;
  answerEn: string;
  answerHi: string;
}

function createEmptyRow(defaultCategoryId: string, index: number): BulkRow {
  return {
    rowKey: `row-${Date.now()}-${index}`,
    expanded: true,
    questionEn: '',
    questionHi: '',
    categoryId: defaultCategoryId,
    startStr: '00:00',
    endStr: '02:00',
    answerEn: '',
    answerHi: '',
  };
}

export function AdminQABulkPage() {
  const { language, pickText } = useLanguage();
  const { sessions, categories, bulkCreateAnswers } = useAdminData();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialSessionId =
    searchParams.get('sessionId') ?? sessions[0]?.id ?? '';
  const defaultCatId = categories[0]?.id ?? '';

  const [sessionId, setSessionId] = useState(initialSessionId);
  const [rows, setRows] = useState<BulkRow[]>([
    createEmptyRow(defaultCatId, 1),
    createEmptyRow(defaultCatId, 2),
  ]);
  const [errorBanner, setErrorBanner] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!sessionId && sessions.length > 0) {
      setSessionId(searchParams.get('sessionId') ?? sessions[0].id);
    }
  }, [sessionId, sessions, searchParams]);

  useEffect(() => {
    if (!defaultCatId) return;
    setRows((prev) =>
      prev.map((row) =>
        row.categoryId ? row : { ...row, categoryId: defaultCatId }
      )
    );
  }, [defaultCatId]);

  const updateRow = (rowKey: string, patch: Partial<BulkRow>) => {
    setRows((prev) =>
      prev.map((row) => (row.rowKey === rowKey ? { ...row, ...patch } : row))
    );
    setErrorBanner('');
  };

  const addRow = () => {
    setRows((prev) => [...prev, createEmptyRow(defaultCatId, prev.length + 1)]);
  };

  const removeRow = (rowKey: string) => {
    if (rows.length <= 1) return;
    setRows((prev) => prev.filter((row) => row.rowKey !== rowKey));
  };

  const handleSaveAll = async () => {
    if (isSaving) return;
    if (!sessionId) {
      setErrorBanner(
        language === 'hi'
          ? 'कृपया पहले एक संबद्ध सत्र चुनें।'
          : 'Please select a linked session before saving.'
      );
      return;
    }

    const validItems = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const num = String(i + 1).padStart(2, '0');
      const hasQuestion = Boolean(row.questionEn.trim() || row.questionHi.trim());

      if (!hasQuestion) {
        setErrorBanner(
          language === 'hi'
            ? `पंक्ति ${num}: कृपया कम से कम एक भाषा में प्रश्न दर्ज करें (या खाली पंक्ति हटाएँ)।`
            : `Row ${num}: Please enter a question in English or Hindi (or remove the blank row).`
        );
        return;
      }

      const startSec = parseTimestampToSeconds(row.startStr);
      const endSec = parseTimestampToSeconds(row.endStr);
      if (startSec === null || endSec === null || endSec <= startSec) {
        setErrorBanner(
          language === 'hi'
            ? `पंक्ति ${num}: कृपया मान्य MM:SS आरंभ एवं समाप्ति समय दर्ज करें (समाप्ति > आरंभ)।`
            : `Row ${num}: Please enter valid MM:SS start & end timestamps (end must exceed start).`
        );
        return;
      }

      const resolvedCategoryId = row.categoryId || defaultCatId;
      if (!resolvedCategoryId) {
        setErrorBanner(
          language === 'hi'
            ? `पंक्ति ${num}: कृपया एक श्रेणी चुनें।`
            : `Row ${num}: Please select a category.`
        );
        return;
      }

      validItems.push({
        sessionId,
        categoryId: resolvedCategoryId,
        question: {
          en: row.questionEn.trim(),
          hi: row.questionHi.trim(),
        },
        answer: {
          en: row.answerEn.trim(),
          hi: row.answerHi.trim(),
        },
        startTime: startSec,
        endTime: endSec,
      });
    }

    setIsSaving(true);
    try {
      await bulkCreateAnswers(validItems);
      navigate('/admin/drafts');
    } catch (err) {
      setErrorBanner(
        err instanceof ApiError
          ? err.message
          : 'Failed to save bulk drafts. Please check your inputs and try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    'mt-1 block w-full rounded border border-saffron/40 bg-surface px-3 py-2 text-sm leading-normal text-brown placeholder:text-brown/45 focus:border-maroon focus:outline-none';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Top Bar: Linked Session Selector & Save All as Drafts */}
      <div className="rounded-lg border border-saffron/30 bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label
              htmlFor="bulk-session-select"
              className="block text-xs font-bold uppercase tracking-wider text-maroon"
            >
              {language === 'hi' ? 'संबद्ध सत्र चुनें' : 'Linked Session'}
            </label>
            <select
              id="bulk-session-select"
              value={sessionId}
              onChange={(e) => {
                setSessionId(e.target.value);
                setErrorBanner('');
              }}
              className="mt-1.5 block w-full max-w-xl rounded border border-saffron/40 bg-cream/60 px-3.5 py-2.5 text-sm leading-normal text-brown focus:border-maroon focus:bg-surface focus:outline-none"
            >
              <option value="">
                {language === 'hi' ? 'एक सत्र चुनें' : 'Select a session'}
              </option>
              {sessions.map((ses) => (
                <option key={ses.id} value={ses.id}>
                  {ses.code} — {pickText(ses.title)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/drafts"
              className="rounded border border-brown/30 bg-surface px-4 py-2.5 text-xs font-semibold text-brown hover:border-maroon hover:text-maroon sm:text-sm"
            >
              {language === 'hi' ? 'प्रारूप देखें' : 'View Drafts'}
            </Link>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSaveAll()}
              className="inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-5 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:opacity-60 sm:text-sm"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>
                {language === 'hi'
                  ? 'सभी प्रारूप के रूप में सहेजें'
                  : 'Save All as Drafts'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Validation Error Banner */}
      {errorBanner && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-maroon/40 bg-surface px-4 py-3 text-sm font-semibold text-maroon"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Expandable / Collapsible Numbered Q&A Rows */}
      <div className="space-y-4">
        {rows.map((row, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const previewTitle =
            (language === 'hi' ? row.questionHi : row.questionEn) ||
            row.questionEn ||
            row.questionHi ||
            (language === 'hi' ? 'नया प्रश्नोत्तर' : 'Untitled Q&A Row');

          return (
            <section
              key={row.rowKey}
              className="overflow-hidden rounded-lg border border-saffron/30 bg-surface"
            >
              {/* Row Header */}
              <div className="flex items-center justify-between gap-3 border-b border-brown/10 bg-cream/70 px-4 py-3 sm:px-5">
                <button
                  type="button"
                  onClick={() =>
                    updateRow(row.rowKey, { expanded: !row.expanded })
                  }
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-saffron/55 bg-surface font-['Inter'] text-xs font-bold text-maroon">
                    {num}
                  </span>
                  <span className="truncate text-sm font-bold text-brown">
                    {previewTitle}
                  </span>
                  <span className="hidden shrink-0 rounded border border-saffron/35 bg-surface px-2 py-0.5 font-['Inter'] text-[11px] font-medium text-brown/75 sm:inline-block">
                    {row.startStr} – {row.endStr}
                  </span>
                  {row.expanded ? (
                    <ChevronUp
                      className="ml-auto h-4 w-4 shrink-0 text-brown/60"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      className="ml-auto h-4 w-4 shrink-0 text-brown/60"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => removeRow(row.rowKey)}
                  disabled={rows.length <= 1}
                  aria-label={`Remove row ${num}`}
                  title={language === 'hi' ? 'पंक्ति हटाएँ' : 'Remove row'}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-transparent text-brown/60 transition-colors hover:border-maroon/30 hover:text-maroon disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Row Body */}
              {row.expanded && (
                <div className="space-y-4 p-4 sm:p-5">
                  {/* Questions (EN & HI) */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-brown">
                        {language === 'hi'
                          ? 'प्रश्न (अंग्रेज़ी)'
                          : 'Question (English)'}
                      </label>
                      <input
                        type="text"
                        value={row.questionEn}
                        onChange={(e) =>
                          updateRow(row.rowKey, { questionEn: e.target.value })
                        }
                        placeholder="Enter question in English..."
                        className={`${inputClass} font-['Inter']`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brown">
                        {language === 'hi'
                          ? 'प्रश्न (हिंदी)'
                          : 'Question (Hindi)'}
                      </label>
                      <input
                        type="text"
                        value={row.questionHi}
                        onChange={(e) =>
                          updateRow(row.rowKey, { questionHi: e.target.value })
                        }
                        placeholder="प्रश्न हिंदी में लिखें..."
                        className={`${inputClass} font-['Noto_Sans_Devanagari']`}
                      />
                    </div>
                  </div>

                  {/* Category + Start & End Timestamps */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-brown">
                        {language === 'hi' ? 'श्रेणी' : 'Category'}
                      </label>
                      <select
                        value={row.categoryId}
                        onChange={(e) =>
                          updateRow(row.rowKey, { categoryId: e.target.value })
                        }
                        className={inputClass}
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {pickText(cat.name)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brown">
                        {language === 'hi' ? 'आरंभ (MM:SS)' : 'Start (MM:SS)'}
                      </label>
                      <input
                        type="text"
                        value={row.startStr}
                        onChange={(e) =>
                          updateRow(row.rowKey, { startStr: e.target.value })
                        }
                        placeholder="00:00"
                        className={`${inputClass} font-['Inter']`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brown">
                        {language === 'hi' ? 'समाप्ति (MM:SS)' : 'End (MM:SS)'}
                      </label>
                      <input
                        type="text"
                        value={row.endStr}
                        onChange={(e) =>
                          updateRow(row.rowKey, { endStr: e.target.value })
                        }
                        placeholder="02:00"
                        className={`${inputClass} font-['Inter']`}
                      />
                    </div>
                  </div>

                  {/* Verified Answer Textareas (EN & HI) */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-brown">
                        {language === 'hi'
                          ? 'सत्यापित उत्तर (अंग्रेज़ी)'
                          : 'Verified Answer (English)'}
                      </label>
                      <textarea
                        rows={3}
                        value={row.answerEn}
                        onChange={(e) =>
                          updateRow(row.rowKey, { answerEn: e.target.value })
                        }
                        placeholder="Verified English answer..."
                        className={`${inputClass} font-['Inter']`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brown">
                        {language === 'hi'
                          ? 'सत्यापित उत्तर (हिंदी)'
                          : 'Verified Answer (Hindi)'}
                      </label>
                      <textarea
                        rows={3}
                        value={row.answerHi}
                        onChange={(e) =>
                          updateRow(row.rowKey, { answerHi: e.target.value })
                        }
                        placeholder="सत्यापित हिंदी उत्तर..."
                        className={`${inputClass} font-['Noto_Sans_Devanagari']`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Bottom "+ Add Another Question Row" Button */}
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center justify-center gap-2 rounded border border-saffron bg-surface px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:bg-cream hover:text-maroon"
        >
          <Plus className="h-4 w-4 text-maroon" aria-hidden="true" />
          <span>
            {language === 'hi'
              ? '+ एक और प्रश्न पंक्ति जोड़ें'
              : '+ Add Another Question Row'}
          </span>
        </button>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => void handleSaveAll()}
          className="inline-flex items-center justify-center gap-2 rounded border border-maroon bg-maroon px-6 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>
            {language === 'hi'
              ? `सभी (${rows.length}) प्रारूप सहेजें`
              : `Save All (${rows.length}) as Drafts`}
          </span>
        </button>
      </div>
    </div>
  );
}
