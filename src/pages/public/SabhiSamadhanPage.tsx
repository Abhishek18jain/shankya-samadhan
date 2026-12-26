import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MessageSquareText,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { api, ApiError } from '../../services/api';
import { formatDate } from '../../utils/format';
import type { Session } from '../../types';

const PAGE_SIZE = 12;

function SessionsSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-lg border border-saffron/20 bg-surface p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-5 w-28 rounded-full bg-cream" />
            <div className="h-5 w-24 rounded-full bg-cream" />
          </div>
          <div className="mt-4 h-6 w-5/6 rounded bg-cream" />
          <div className="mt-2 h-4 w-2/3 rounded bg-cream/80" />
          <div className="mt-6 flex items-center justify-between border-t border-brown/10 pt-4">
            <div className="h-4 w-28 rounded bg-cream" />
            <div className="h-4 w-24 rounded bg-cream" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SabhiSamadhanPage() {
  const { language, t, pickText } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawPage = Number.parseInt(searchParams.get('page') ?? '1', 10);
  const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [sessions, setSessions] = useState<Session[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const requestIdRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  const fetchSessions = useCallback(
    async (pageNumber: number) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      const currentRequestId = ++requestIdRef.current;

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const res = await api.public.getSessions(
          { page: pageNumber, limit: PAGE_SIZE },
          { signal: controller.signal }
        );

        if (currentRequestId !== requestIdRef.current) return;

        // Deduplicate defensively by session id
        const seen = new Set<string>();
        const uniqueItems = res.items.filter((item) => {
          if (seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        });

        setSessions(uniqueItems);
        setTotal(res.total);
        setTotalPages(res.totalPages);

        // If user navigated to a page past totalPages, gently snap back
        if (pageNumber > res.totalPages && res.totalPages >= 1) {
          const nextParams = new URLSearchParams(searchParamsRef.current);
          if (res.totalPages === 1) {
            nextParams.delete('page');
          } else {
            nextParams.set('page', String(res.totalPages));
          }
          setSearchParams(nextParams, { replace: true });
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        if (currentRequestId !== requestIdRef.current) return;

        const message =
          err instanceof ApiError
            ? err.message
            : t.sabhiSamadhan.errorDescription;
        setErrorMessage(message);
        setSessions([]);
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [setSearchParams, t.sabhiSamadhan.errorDescription]
  );

  useEffect(() => {
    void fetchSessions(currentPage);
    return () => {
      controllerRef.current?.abort();
    };
  }, [currentPage, retryCounter, fetchSessions]);

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    const nextParams = new URLSearchParams(searchParams);
    if (clamped === 1) {
      nextParams.delete('page');
    } else {
      nextParams.set('page', String(clamped));
    }
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatQuestionCount = (count?: number): string | null => {
    if (typeof count !== 'number' || Number.isNaN(count)) return null;
    if (count === 0) return t.sabhiSamadhan.noQuestionsCount;
    const label =
      count === 1
        ? t.sabhiSamadhan.questionSingular
        : t.sabhiSamadhan.questionPlural;
    return `${count} ${label}`;
  };

  return (
    <div className="bg-cream py-8 text-brown sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header Card */}
        <header className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1
                className={`text-2xl font-bold text-maroon sm:text-3xl ${
                  language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
                }`}
              >
                {t.sabhiSamadhan.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-brown/80">
                {t.sabhiSamadhan.subtitle}
              </p>
            </div>

            {!isLoading && !errorMessage && total > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-saffron/40 bg-cream px-3.5 py-1 text-xs font-semibold text-maroon sm:self-auto">
                <BookOpen className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
                <span>
                  <span className="font-['Inter']">{total}</span>{' '}
                  {total === 1
                    ? t.sabhiSamadhan.totalSessionsSingular
                    : t.sabhiSamadhan.totalSessionsPlural}
                </span>
              </span>
            )}
          </div>
        </header>

        {/* Main Content */}
        <div className="mt-7">
          {/* Error State */}
          {errorMessage && (
            <div
              role="alert"
              className="flex flex-col items-start justify-between gap-4 rounded-lg border border-maroon/40 bg-surface p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-maroon"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-bold text-maroon">
                    {t.sabhiSamadhan.errorTitle}
                  </h2>
                  <p className="mt-1 text-xs text-brown/80">{errorMessage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRetryCounter((c) => c + 1)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sabhiSamadhan.retryButton}</span>
              </button>
            </div>
          )}

          {/* Loading State */}
          {!errorMessage && isLoading && (
            <div aria-busy="true" aria-label={t.sabhiSamadhan.loadingSessions}>
              <SessionsSkeletonGrid count={6} />
            </div>
          )}

          {/* Empty State */}
          {!errorMessage && !isLoading && sessions.length === 0 && (
            <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center sm:p-10">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-saffron/40 bg-cream text-maroon">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-maroon sm:text-xl">
                {t.sabhiSamadhan.emptyTitle}
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-brown/80">
                {t.sabhiSamadhan.emptyDescription}
              </p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/samadhan"
                  className="inline-flex items-center justify-center rounded border border-maroon bg-maroon px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
                >
                  {t.nav.findSamadhan}
                </Link>
                <Link
                  to="/submit"
                  className="inline-flex items-center justify-center rounded border border-brown/30 bg-surface px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
                >
                  {t.nav.submitJigyasa}
                </Link>
              </div>
            </div>
          )}

          {/* Published Sessions List Grid */}
          {!errorMessage && !isLoading && sessions.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {sessions.map((session) => {
                  const title = pickText(session.title);
                  const secondaryTitle =
                    language === 'hi' ? session.title.en : session.title.hi;
                  const showSecondaryTitle =
                    Boolean(secondaryTitle) && secondaryTitle !== title;
                  const formattedDate = formatDate(session.date, language);
                  const countLabel = formatQuestionCount(
                    session.questionCount ?? session.linkedQACount
                  );

                  return (
                    <Link
                      key={session.id}
                      to={`/sabhi-samadhan/${session.id}`}
                      className="group flex h-full flex-col rounded-lg border border-saffron/30 bg-surface p-5 transition-all hover:border-maroon/60 hover:shadow-sm focus-visible:outline-maroon sm:p-6"
                    >
                      {/* Top Metadata Row: Date + Question Count */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron/35 bg-cream px-3 py-0.5 text-xs font-medium text-brown">
                          <Calendar
                            className="h-3.5 w-3.5 text-saffron"
                            aria-hidden="true"
                          />
                          <span>{formattedDate}</span>
                        </span>

                        {countLabel && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-maroon/20 bg-maroon/5 px-3 py-0.5 text-xs font-semibold text-maroon">
                            <MessageSquareText
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>{countLabel}</span>
                          </span>
                        )}
                      </div>

                      {/* Session Title */}
                      <h2
                        className={`mt-4 text-lg font-bold text-maroon transition-colors group-hover:underline sm:text-xl ${
                          language === 'hi' ? 'leading-[1.6]' : 'leading-snug'
                        }`}
                      >
                        {title}
                      </h2>

                      {showSecondaryTitle && (
                        <p className="mt-1 text-xs font-medium text-brown/65">
                          {secondaryTitle}
                        </p>
                      )}

                      {session.description && (
                        <p className="mt-2.5 line-clamp-2 text-sm text-brown/80">
                          {session.description}
                        </p>
                      )}

                      {/* Bottom Row: Open Indicator */}
                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-brown/10 pt-4 text-xs sm:text-sm">
                        <span className="font-['Inter'] text-xs text-brown/60">
                          {session.code}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-maroon transition-transform group-hover:translate-x-0.5">
                          <span>{t.sabhiSamadhan.openSessionCta}</span>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-8 flex flex-wrap items-center justify-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="inline-flex items-center gap-1.5 rounded border border-saffron/45 bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>{t.sabhiSamadhan.previousPage}</span>
                  </button>

                  <span className="px-3 text-xs font-medium text-brown/80 sm:text-sm">
                    {t.sabhiSamadhan.pageOf}{' '}
                    <strong className="font-['Inter'] text-maroon">
                      {currentPage}
                    </strong>{' '}
                    / <span className="font-['Inter']">{totalPages}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="inline-flex items-center gap-1.5 rounded border border-saffron/45 bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                  >
                    <span>{t.sabhiSamadhan.nextPage}</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
