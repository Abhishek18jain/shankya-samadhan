import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Search,
  Send,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { ApiError } from '../../services/api';
import { formatDate, formatTimestamp } from '../../utils/format';

type DraftFilter = 'all' | 'ready' | 'needs_translation';

export function AdminDraftsPage() {
  const { language, pickText } = useLanguage();
  const { answers, sessions, publishAnswer } = useAdminData();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<DraftFilter>('all');
  const [publishedBanner, setPublishedBanner] = useState('');
  const [publishError, setPublishError] = useState('');
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const sessionMap = useMemo(
    () => new Map(sessions.map((s) => [s.id, s])),
    [sessions]
  );

  const drafts = useMemo(
    () => answers.filter((a) => a.status === 'draft'),
    [answers]
  );

  const enrichedDrafts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return drafts
      .map((ans) => {
        const hiReady = Boolean(ans.question.hi.trim() && ans.answer.hi.trim());
        const enReady = Boolean(ans.question.en.trim() && ans.answer.en.trim());
        const isReady = hiReady && enReady;
        return { ans, hiReady, enReady, isReady };
      })
      .filter(({ ans, isReady }) => {
        if (filter === 'ready' && !isReady) return false;
        if (filter === 'needs_translation' && isReady) return false;

        if (q) {
          const ses = sessionMap.get(ans.sessionId);
          const haystack = [
            ans.id,
            ans.question.hi,
            ans.question.en,
            ans.answer.hi,
            ans.answer.en,
            ses?.code ?? '',
            ses?.title.hi ?? '',
            ses?.title.en ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      });
  }, [drafts, filter, searchQuery, sessionMap]);

  const handlePublish = async (id: string) => {
    setPublishError('');
    setPublishingId(id);
    try {
      await publishAnswer(id);
      setPublishedBanner(
        language === 'hi'
          ? `प्रविष्टि ${id.toUpperCase()} सफलतापूर्वक प्रकाशित हो गई है और सार्वजनिक पोर्टल पर उपलब्ध है।`
          : `Entry ${id.toUpperCase()} has been published and is now live on the public repository.`
      );
    } catch (err) {
      setPublishError(
        err instanceof ApiError ? err.message : 'Failed to publish draft.'
      );
    } finally {
      setPublishingId(null);
    }
  };

  const filterPills: Array<{ value: DraftFilter; label: string }> = [
    {
      value: 'all',
      label: language === 'hi' ? 'सभी प्रारूप' : 'All Drafts',
    },
    {
      value: 'ready',
      label:
        language === 'hi'
          ? 'तैयार (HI ✓ / EN ✓)'
          : 'Ready (HI ✓ / EN ✓)',
    },
    {
      value: 'needs_translation',
      label: language === 'hi' ? 'अनुवाद शेष' : 'Needs Translation',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Top Search & Filter Bar */}
      <div className="rounded-lg border border-saffron/30 bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brown/50"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'प्रारूप प्रश्न, आईडी या सत्र से खोजें...'
                  : 'Search drafts by question, reference ID, or session...'
              }
              aria-label={language === 'hi' ? 'प्रारूप खोजें' : 'Search drafts'}
              className="w-full rounded border border-saffron/40 bg-cream/60 py-2 pr-4 pl-10 text-sm leading-normal text-brown placeholder:text-brown/50 focus:border-maroon focus:bg-surface focus:outline-none"
            />
          </div>

          <Link
            to="/admin/qa/new"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'hi' ? 'नया प्रश्नोत्तर' : 'New Q&A Entry'}
            </span>
          </Link>
        </div>

        {/* Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brown/10 pt-3.5">
          <div
            role="group"
            aria-label="Draft readiness filter"
            className="flex flex-wrap items-center gap-2"
          >
            {filterPills.map((pill) => {
              const active = filter === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => setFilter(pill.value)}
                  aria-pressed={active}
                  className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-maroon bg-maroon text-surface'
                      : 'border-saffron/40 bg-cream text-brown hover:border-maroon hover:text-maroon'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-brown/70">
            {language === 'hi'
              ? `${enrichedDrafts.length} प्रारूप`
              : `${enrichedDrafts.length} draft(s)`}
          </span>
        </div>
      </div>

      {/* Published Confirmation Banner */}
      {publishedBanner && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-verified/35 bg-surface px-4 py-3 text-sm font-semibold text-verified"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{publishedBanner}</span>
        </div>
      )}

      {publishError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-lg border border-maroon/40 bg-surface px-4 py-3 text-sm font-semibold text-maroon"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{publishError}</span>
        </div>
      )}

      {/* Empty State */}
      {enrichedDrafts.length === 0 ? (
        <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
          <p className="text-base font-bold text-maroon">
            {language === 'hi'
              ? 'इस श्रेणी में कोई प्रारूप शेष नहीं है'
              : 'No drafts match this filter'}
          </p>
          <p className="mt-1 text-sm text-brown/75">
            {language === 'hi'
              ? 'नया प्रश्नोत्तर जोड़ें या अन्य फ़िल्टर चुनें।'
              : 'Create a new Q&A draft or switch filter tabs above.'}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-lg border border-saffron/30 bg-surface lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brown/10 bg-cream/70 text-xs font-semibold uppercase tracking-wider text-brown/75">
                    <th className="px-5 py-3.5">
                      {language === 'hi'
                        ? 'प्रश्न, संदर्भ एवं समय-चिह्न'
                        : 'Question, Ref ID & Timestamp'}
                    </th>
                    <th className="px-4 py-3.5">
                      {language === 'hi' ? 'संबद्ध सत्र' : 'Linked Session'}
                    </th>
                    <th className="px-4 py-3.5">
                      {language === 'hi'
                        ? 'भाषा पूर्णता'
                        : 'Language Completeness'}
                    </th>
                    <th className="px-4 py-3.5">
                      {language === 'hi' ? 'अंतिम संपादन' : 'Last Edited'}
                    </th>
                    <th className="px-5 py-3.5 text-right">
                      {language === 'hi' ? 'कार्य' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brown/10">
                  {enrichedDrafts.map(({ ans, hiReady, enReady, isReady }) => {
                    const ses = sessionMap.get(ans.sessionId);
                    const displayQuestion =
                      pickText(ans.question) ||
                      ans.question.en ||
                      ans.question.hi;

                    return (
                      <tr
                        key={ans.id}
                        className="transition-colors hover:bg-cream/40"
                      >
                        <td className="max-w-md px-5 py-4 align-top">
                          <p className="line-clamp-2 font-semibold text-brown">
                            {displayQuestion}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-['Inter'] font-semibold text-maroon uppercase">
                              {ans.id}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded border border-saffron/35 bg-cream px-2 py-0.5 font-['Inter'] text-[11px] font-medium text-brown">
                              <Clock
                                className="h-3 w-3 text-saffron"
                                aria-hidden="true"
                              />
                              {formatTimestamp(ans.startTime)} –{' '}
                              {formatTimestamp(ans.endTime)}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 align-top text-xs text-brown/85">
                          {ses ? (
                            <Link
                              to={`/admin/sessions/${ses.id}`}
                              className="font-semibold text-maroon hover:underline"
                            >
                              {ses.code}
                            </Link>
                          ) : (
                            ans.sessionId
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 align-top">
                          <div className="flex items-center gap-1.5 font-['Inter'] text-xs font-semibold">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 ${
                                hiReady
                                  ? 'border-verified/35 bg-verified/10 text-verified'
                                  : 'border-maroon/35 bg-saffron/10 text-maroon'
                              }`}
                            >
                              HI {hiReady ? '✓' : '✕'}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 ${
                                enReady
                                  ? 'border-verified/35 bg-verified/10 text-verified'
                                  : 'border-maroon/35 bg-saffron/10 text-maroon'
                              }`}
                            >
                              EN {enReady ? '✓' : '✕'}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 align-top text-xs text-brown/75">
                          {formatDate(ans.updatedAt, language)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 align-top text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/admin/qa/${ans.id}/edit`}
                              className="inline-flex items-center gap-1 rounded border border-brown/30 bg-surface px-2.5 py-1 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
                            >
                              <Pencil
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>
                                {language === 'hi' ? 'संपादित' : 'Edit'}
                              </span>
                            </Link>
                            <button
                              type="button"
                              disabled={!isReady || publishingId === ans.id}
                              onClick={() => void handlePublish(ans.id)}
                              title={
                                !isReady
                                  ? language === 'hi'
                                    ? 'प्रकाशन से पहले दोनों भाषाओं में सामग्री पूर्ण करें'
                                    : 'Complete both Hindi and English content before publishing'
                                  : undefined
                              }
                              className="inline-flex items-center gap-1 rounded border border-maroon bg-maroon px-3 py-1 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:cursor-not-allowed disabled:border-brown/20 disabled:bg-brown/15 disabled:text-brown/50"
                            >
                              <Send
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>
                                {language === 'hi' ? 'प्रकाशित करें' : 'Publish'}
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Cards (< lg) */}
          <div className="space-y-3.5 lg:hidden">
            {enrichedDrafts.map(({ ans, hiReady, enReady, isReady }) => {
              const ses = sessionMap.get(ans.sessionId);
              const displayQuestion =
                pickText(ans.question) || ans.question.en || ans.question.hi;

              return (
                <article
                  key={ans.id}
                  className="rounded-lg border border-saffron/30 bg-surface p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-['Inter'] font-bold text-maroon uppercase">
                      {ans.id}
                    </span>
                    <div className="flex items-center gap-1.5 font-['Inter'] font-semibold">
                      <span
                        className={`rounded-full border px-2 py-0.5 ${
                          hiReady
                            ? 'border-verified/35 bg-verified/10 text-verified'
                            : 'border-maroon/35 bg-saffron/10 text-maroon'
                        }`}
                      >
                        HI {hiReady ? '✓' : '✕'}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 ${
                          enReady
                            ? 'border-verified/35 bg-verified/10 text-verified'
                            : 'border-maroon/35 bg-saffron/10 text-maroon'
                        }`}
                      >
                        EN {enReady ? '✓' : '✕'}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm font-semibold text-brown">
                    {displayQuestion}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-brown/75">
                    <span className="rounded border border-saffron/35 bg-cream px-2 py-0.5 font-['Inter'] text-[11px] font-medium">
                      {formatTimestamp(ans.startTime)} –{' '}
                      {formatTimestamp(ans.endTime)}
                    </span>
                    {ses && (
                      <span className="font-['Inter'] font-semibold text-brown">
                        {ses.code}
                      </span>
                    )}
                    <span>• {formatDate(ans.updatedAt, language)}</span>
                  </div>

                  <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-brown/10 pt-3">
                    <Link
                      to={`/admin/qa/${ans.id}/edit`}
                      className="inline-flex items-center gap-1 rounded border border-brown/30 bg-surface px-3 py-1.5 text-xs font-semibold text-brown hover:border-maroon hover:text-maroon"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{language === 'hi' ? 'संपादित' : 'Edit'}</span>
                    </Link>
                    <button
                      type="button"
                      disabled={!isReady || publishingId === ans.id}
                      onClick={() => void handlePublish(ans.id)}
                      className="inline-flex items-center gap-1 rounded border border-maroon bg-maroon px-3 py-1.5 text-xs font-semibold text-surface hover:bg-maroon/90 disabled:cursor-not-allowed disabled:border-brown/20 disabled:bg-brown/15 disabled:text-brown/50"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {language === 'hi' ? 'प्रकाशित करें' : 'Publish'}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
