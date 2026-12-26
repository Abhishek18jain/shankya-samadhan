import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ChevronRight,
  ExternalLink,
  Loader2,
  MessageSquareText,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api, ApiError } from '../../services/api';
import {
  formatDate,
  formatTimestamp,
  isValidYouTubeVideoId,
  parseYouTubeVideoId,
} from '../../utils/format';
import { FormattedText } from '../../components/FormattedText';
import type { Answer, Session } from '../../types';

const QUESTIONS_PAGE_SIZE = 20;

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl animate-pulse space-y-6 px-4 sm:px-6">
      <div className="h-4 w-48 rounded bg-surface" />
      <div className="rounded-lg border border-saffron/25 bg-surface p-6 sm:p-8">
        <div className="flex gap-2.5">
          <div className="h-5 w-32 rounded-full bg-cream" />
          <div className="h-5 w-24 rounded-full bg-cream" />
        </div>
        <div className="mt-4 h-8 w-3/4 rounded bg-cream" />
        <div className="mt-2 h-4 w-1/2 rounded bg-cream/80" />
      </div>
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-lg border border-saffron/20 bg-surface p-6 sm:p-7"
        >
          <div className="h-4 w-24 rounded bg-cream" />
          <div className="mt-3 h-5 w-full rounded bg-cream" />
          <div className="mt-2 h-5 w-4/5 rounded bg-cream" />
          <div className="mt-5 border-t border-brown/10 pt-4">
            <div className="h-4 w-20 rounded bg-cream" />
            <div className="mt-3 h-4 w-full rounded bg-cream/80" />
            <div className="mt-1.5 h-4 w-11/12 rounded bg-cream/80" />
            <div className="mt-1.5 h-4 w-3/4 rounded bg-cream/80" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SabhiSamadhanDetailPage() {
  const { id } = useParams();
  const { language, t, pickText } = useLanguage();
  const { categories } = useAdminData();

  const [session, setSession] = useState<Session | null>(null);
  const [questions, setQuestions] = useState<Answer[]>([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const requestIdRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const fetchSessionBatch = useCallback(
    async (targetPage: number, mode: 'replace' | 'append') => {
      if (!id) {
        setNotFound(true);
        setIsInitialLoading(false);
        return;
      }

      if (mode === 'append' && isFetchingRef.current) return;

      if (mode === 'replace') {
        controllerRef.current?.abort();
      }

      const controller = new AbortController();
      controllerRef.current = controller;
      const currentRequestId = ++requestIdRef.current;
      isFetchingRef.current = true;

      if (mode === 'replace') {
        setIsInitialLoading(true);
        setNotFound(false);
        setErrorMessage(null);
        setLoadMoreError(null);
      } else {
        setIsLoadingMore(true);
        setLoadMoreError(null);
      }

      try {
        const res = await api.public.getSessionById(
          id,
          { page: targetPage, limit: QUESTIONS_PAGE_SIZE },
          { signal: controller.signal }
        );

        if (currentRequestId !== requestIdRef.current) return;

        setSession(res.session);
        setTotalQuestions(res.total);
        setPage(res.page);
        setHasMore(res.hasMore);

        // Ensure strict mapping to the requested session & deduplicate by id
        const scopedItems = res.items.filter((item) => item.sessionId === res.session.id);

        if (mode === 'replace') {
          const seen = new Set<string>();
          setQuestions(
            scopedItems.filter((item) => {
              if (seen.has(item.id)) return false;
              seen.add(item.id);
              return true;
            })
          );
        } else {
          setQuestions((prev) => {
            const seen = new Set(prev.map((q) => q.id));
            const uniqueNext = scopedItems.filter((q) => !seen.has(q.id));
            return [...prev, ...uniqueNext];
          });
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          (err instanceof DOMException && err.name === 'AbortError')
        ) {
          return;
        }
        if (currentRequestId !== requestIdRef.current) return;

        if (mode === 'replace') {
          if (err instanceof ApiError && err.status === 404) {
            setNotFound(true);
            setSession(null);
            setQuestions([]);
          } else {
            setErrorMessage(
              err instanceof ApiError
                ? err.message
                : t.sabhiSamadhan.detail.errorDescription
            );
          }
        } else {
          setLoadMoreError(
            err instanceof ApiError
              ? err.message
              : t.sabhiSamadhan.detail.errorDescription
          );
        }
      } finally {
        if (currentRequestId === requestIdRef.current) {
          isFetchingRef.current = false;
          setIsInitialLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [id, t.sabhiSamadhan.detail.errorDescription]
  );

  useEffect(() => {
    setPage(1);
    setHasMore(false);
    void fetchSessionBatch(1, 'replace');

    return () => {
      controllerRef.current?.abort();
    };
  }, [fetchSessionBatch, retryCounter]);

  const handleLoadMore = () => {
    if (!hasMore || isFetchingRef.current) return;
    void fetchSessionBatch(page + 1, 'append');
  };

  if (isInitialLoading) {
    return (
      <div
        className="bg-cream py-8 text-brown sm:py-12"
        aria-busy="true"
        aria-label={t.sabhiSamadhan.detail.loadingSession}
      >
        <DetailSkeleton />
      </div>
    );
  }

  if (notFound || (!errorMessage && !session)) {
    return (
      <section className="bg-cream py-14 text-brown">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
            <h1 className="text-2xl font-bold text-maroon">
              {t.sabhiSamadhan.detail.notFoundTitle}
            </h1>
            <p className="mt-2.5 text-sm text-brown/80">
              {t.sabhiSamadhan.detail.notFoundDescription}
            </p>
            <Link
              to="/sabhi-samadhan"
              className="mt-6 inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.sabhiSamadhan.detail.backToList}</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (errorMessage || !session) {
    return (
      <section className="bg-cream py-14 text-brown">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div
            role="alert"
            className="flex flex-col items-start justify-between gap-4 rounded-lg border border-maroon/40 bg-surface p-6 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-maroon"
                aria-hidden="true"
              />
              <div>
                <h1 className="text-base font-bold text-maroon">
                  {t.sabhiSamadhan.detail.errorTitle}
                </h1>
                <p className="mt-1 text-sm text-brown/80">{errorMessage}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRetryCounter((c) => c + 1)}
                className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sabhiSamadhan.retryButton}</span>
              </button>
              <Link
                to="/sabhi-samadhan"
                className="inline-flex items-center gap-1.5 rounded border border-brown/30 bg-surface px-4 py-2 text-xs font-semibold text-brown hover:border-maroon hover:text-maroon"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.sabhiSamadhan.detail.backToList}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const sessionTitle = pickText(session.title);
  const secondaryTitle =
    language === 'hi' ? session.title.en : session.title.hi;
  const showSecondaryTitle =
    Boolean(secondaryTitle) && secondaryTitle !== sessionTitle;
  const formattedSessionDate = formatDate(session.date, language);

  const resolvedVideoId = isValidYouTubeVideoId(session.youtubeVideoId)
    ? session.youtubeVideoId
    : session.youtubeUrl
      ? parseYouTubeVideoId(session.youtubeUrl)
      : null;
  const directYouTubeUrl = resolvedVideoId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(resolvedVideoId)}`
    : null;

  const questionCountText =
    totalQuestions === 0
      ? t.sabhiSamadhan.noQuestionsCount
      : `${totalQuestions} ${
          totalQuestions === 1
            ? t.sabhiSamadhan.questionSingular
            : t.sabhiSamadhan.questionPlural
        }`;

  return (
    <div className="bg-cream py-8 text-brown sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Top Breadcrumb & Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-brown/70 sm:text-sm"
          >
            <Link
              to="/sabhi-samadhan"
              className="transition-colors hover:text-maroon hover:underline"
            >
              {t.sabhiSamadhan.detail.breadcrumbRoot}
            </Link>
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-saffron"
              aria-hidden="true"
            />
            <span className="line-clamp-1 text-brown/90">{sessionTitle}</span>
          </nav>

          <Link
            to="/sabhi-samadhan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-maroon hover:underline sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.sabhiSamadhan.detail.backToList}</span>
          </Link>
        </div>

        {/* Session Header Card */}
        <header className="mt-5 rounded-lg border border-saffron/35 bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron/40 bg-cream px-3 py-1 font-medium text-brown">
              <Calendar className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              <span>
                {t.sabhiSamadhan.detail.sessionDateLabel}: {formattedSessionDate}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-maroon/20 bg-maroon/5 px-3 py-1 font-semibold text-maroon">
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{questionCountText}</span>
            </span>
          </div>

          <h1
            className={`mt-4 text-2xl font-bold text-maroon sm:text-3xl ${
              language === 'hi' ? 'leading-[1.5]' : 'leading-tight'
            }`}
          >
            {sessionTitle}
          </h1>

          {showSecondaryTitle && (
            <p className="mt-1.5 text-sm font-medium text-brown/65">
              {secondaryTitle}
            </p>
          )}

          {session.description && (
            <p className="mt-4 text-sm leading-relaxed text-brown/85">
              {session.description}
            </p>
          )}

          {directYouTubeUrl && (
            <div className="mt-5 border-t border-brown/10 pt-4">
              <a
                href={directYouTubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-saffron/45 bg-cream px-3.5 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon sm:text-sm"
              >
                <Play className="h-3.5 w-3.5 text-maroon" aria-hidden="true" />
                <span>{t.sabhiSamadhan.detail.watchFullVideo}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </header>

        {/* Questions & Answers Section */}
        <section
          aria-labelledby="session-qa-heading"
          className="mt-8 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="session-qa-heading"
              className="text-lg font-bold text-maroon sm:text-xl"
            >
              {t.sabhiSamadhan.detail.questionsCountLabel}{' '}
              <span className="font-['Inter'] text-base font-semibold text-brown/75">
                ({totalQuestions})
              </span>
            </h2>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
              <h3 className="text-base font-bold text-maroon sm:text-lg">
                {t.sabhiSamadhan.detail.emptyQuestionsTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-brown/80">
                {t.sabhiSamadhan.detail.emptyQuestionsDescription}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/sabhi-samadhan"
                  className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90 sm:text-sm"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{t.sabhiSamadhan.detail.backToList}</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {questions.map((qa, index) => {
                const questionNumber = index + 1;
                const questionText = pickText(qa.question).trim();
                const answerText = pickText(qa.answer).trim();
                const category = categoryMap.get(qa.categoryId);
                const timestamp = formatTimestamp(qa.startTime);

                return (
                  <article
                    key={qa.id}
                    className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7"
                  >
                    {/* Question Header Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded bg-maroon/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-maroon sm:text-sm">
                        {t.sabhiSamadhan.detail.questionHeadingPrefix}{' '}
                        <span className="ml-1 font-['Inter']">
                          {questionNumber}
                        </span>
                      </span>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {category && (
                          <span className="rounded-full border border-saffron/35 bg-cream px-2.5 py-0.5 font-medium text-brown/85">
                            {pickText(category.name)}
                          </span>
                        )}
                        <Link
                          to={`/samadhan/${qa.id}`}
                          className="inline-flex items-center gap-1 rounded border border-saffron/40 bg-cream px-2.5 py-0.5 font-semibold text-maroon transition-colors hover:border-maroon hover:bg-maroon hover:text-surface"
                        >
                          <Play className="h-3 w-3" aria-hidden="true" />
                          <span>{t.sabhiSamadhan.detail.watchClipLink}</span>
                          <span className="font-['Inter']">({timestamp})</span>
                        </Link>
                      </div>
                    </div>

                    {/* Complete Question Text */}
                    <h3
                      className={`mt-3.5 text-base font-bold text-maroon sm:text-lg ${
                        language === 'hi' ? 'leading-[1.65]' : 'leading-snug'
                      }`}
                    >
                      {questionText}
                    </h3>

                    {/* Corresponding Answer */}
                    <div className="mt-5 border-t border-brown/10 pt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-saffron sm:text-sm">
                        {t.sabhiSamadhan.detail.answerHeading}
                      </p>

                      {answerText ? (
                        <FormattedText
                          text={answerText}
                          className={`mt-2 text-sm text-brown sm:text-base ${
                            language === 'hi'
                              ? 'leading-[1.75]'
                              : 'leading-relaxed'
                          }`}
                        />
                      ) : (
                        <p className="mt-2 text-sm italic text-brown/65">
                          {t.sabhiSamadhan.detail.unansweredFallback}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}

              {/* Load More Error */}
              {loadMoreError && (
                <div
                  role="alert"
                  className="flex flex-col items-center justify-between gap-3 rounded-lg border border-maroon/35 bg-surface px-5 py-4 sm:flex-row"
                >
                  <p className="text-xs font-medium text-maroon">
                    {loadMoreError}
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-1.5 text-xs font-semibold text-surface hover:bg-maroon/90"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.sabhiSamadhan.retryButton}</span>
                  </button>
                </div>
              )}

              {/* Load More / End Indicator */}
              <div className="pt-2 text-center">
                {hasMore && !isLoadingMore && !loadMoreError && (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="inline-flex items-center gap-2 rounded border border-saffron/45 bg-surface px-5 py-2.5 text-xs font-semibold text-maroon transition-colors hover:border-maroon hover:bg-cream sm:text-sm"
                  >
                    <span>{t.sabhiSamadhan.detail.loadMoreQuestions}</span>
                  </button>
                )}

                {isLoadingMore && (
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-brown/75 sm:text-sm">
                    <Loader2
                      className="h-4 w-4 animate-spin text-maroon"
                      aria-hidden="true"
                    />
                    <span>{t.sabhiSamadhan.detail.loadingMoreQuestions}</span>
                  </span>
                )}

                {!hasMore && totalQuestions > QUESTIONS_PAGE_SIZE && (
                  <p className="text-xs font-medium text-brown/60">
                    {t.sabhiSamadhan.detail.allQuestionsLoadedPrefix}{' '}
                    <span className="font-['Inter']">{totalQuestions}</span>{' '}
                    {t.sabhiSamadhan.detail.allQuestionsLoadedSuffix}
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
