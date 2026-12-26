import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownUp,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { useDebounce } from '../../hooks/useDebounce';
import { api, ApiError } from '../../services/api';
import { AnswerCard } from '../../components/AnswerCard';
import type { Answer } from '../../types';

const PAGE_SIZE = 6;
type SortOrder = 'newest' | 'oldest';

function AnswerSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-lg border border-saffron/20 bg-surface p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="h-5 w-28 rounded-full bg-cream" />
            <div className="h-5 w-20 rounded-full bg-cream" />
          </div>
          <div className="mt-4 h-5 w-full rounded bg-cream" />
          <div className="mt-2 h-5 w-4/5 rounded bg-cream" />
          <div className="mt-4 h-3.5 w-full rounded bg-cream/80" />
          <div className="mt-1.5 h-3.5 w-3/4 rounded bg-cream/80" />
          <div className="mt-6 flex items-center justify-between border-t border-brown/10 pt-4">
            <div className="h-4 w-32 rounded bg-cream" />
            <div className="h-4 w-24 rounded bg-cream" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FindSamadhanPage() {
  const { language, t, pickText } = useLanguage();
  const { categories, sessions } = useAdminData();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = searchParams.get('q') ?? '';
  const urlCategory = searchParams.get('category') ?? '';
  const urlSession = searchParams.get('sessionId') ?? '';
  const urlDateFrom = searchParams.get('dateFrom') ?? '';
  const urlDateTo = searchParams.get('dateTo') ?? '';
  const urlSort: SortOrder =
    searchParams.get('sort') === 'oldest' ? 'oldest' : 'newest';

  const [searchInput, setSearchInput] = useState(urlQ);
  const [appliedQuery, setAppliedQuery] = useState(urlQ.trim());
  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [selectedSession, setSelectedSession] = useState(urlSession);
  const [dateFrom, setDateFrom] = useState(urlDateFrom);
  const [dateTo, setDateTo] = useState(urlDateTo);
  const [sortOrder, setSortOrder] = useState<SortOrder>(urlSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Debounce typing to prevent unnecessary API requests
  const debouncedSearch = useDebounce(searchInput.trim(), 350);

  // Server-backed paginated state
  const [items, setItems] = useState<Answer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  // Request lifecycle guards (prevent stale updates and duplicate concurrent fetches)
  const requestIdRef = useRef(0);
  const activeControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lastWrittenSearchRef = useRef(searchParams.toString());

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  // Apply debounced search input when the user stops typing
  useEffect(() => {
    setAppliedQuery(debouncedSearch);
  }, [debouncedSearch]);

  // Sync external URL navigation (e.g., Homepage topic pills or browser Back/Forward)
  useEffect(() => {
    const currentStr = searchParams.toString();
    if (currentStr === lastWrittenSearchRef.current) return;
    lastWrittenSearchRef.current = currentStr;

    setSearchInput(urlQ);
    setAppliedQuery(urlQ.trim());
    setSelectedCategory(urlCategory);
    setSelectedSession(urlSession);
    setDateFrom(urlDateFrom);
    setDateTo(urlDateTo);
    setSortOrder(urlSort);
  }, [
    searchParams,
    urlQ,
    urlCategory,
    urlSession,
    urlDateFrom,
    urlDateTo,
    urlSort,
  ]);

  // Keep URL query params synchronized with committed filters without clobbering external navigations
  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (appliedQuery) nextParams.set('q', appliedQuery);
    if (selectedCategory) nextParams.set('category', selectedCategory);
    if (selectedSession) nextParams.set('sessionId', selectedSession);
    if (dateFrom) nextParams.set('dateFrom', dateFrom);
    if (dateTo) nextParams.set('dateTo', dateTo);
    if (sortOrder !== 'newest') nextParams.set('sort', sortOrder);

    const nextStr = nextParams.toString();
    if (nextStr !== lastWrittenSearchRef.current) {
      lastWrittenSearchRef.current = nextStr;
      setSearchParams(nextParams, { replace: true });
    }
  }, [
    appliedQuery,
    selectedCategory,
    selectedSession,
    dateFrom,
    dateTo,
    sortOrder,
    setSearchParams,
  ]);

  // Escape key & scroll lock for mobile filter drawer
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFiltersOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFiltersOpen]);

  const fetchBatch = useCallback(
    async (targetPage: number, mode: 'replace' | 'append') => {
      if (mode === 'append' && isFetchingRef.current) {
        return;
      }

      // Cancel any in-flight request when replacing the result set
      if (mode === 'replace' && activeControllerRef.current) {
        activeControllerRef.current.abort();
      }

      const controller = new AbortController();
      activeControllerRef.current = controller;
      const currentRequestId = ++requestIdRef.current;
      isFetchingRef.current = true;

      if (mode === 'replace') {
        setIsInitialLoading(true);
        setErrorMessage(null);
        setLoadMoreError(null);
      } else {
        setIsLoadingMore(true);
        setLoadMoreError(null);
      }

      try {
        const res = await api.public.getAnswers(
          {
            q: appliedQuery || undefined,
            category: selectedCategory || undefined,
            sessionId: selectedSession || undefined,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
            sort: sortOrder,
            page: targetPage,
            limit: PAGE_SIZE,
          },
          { signal: controller.signal }
        );

        // Ignore stale responses
        if (currentRequestId !== requestIdRef.current) return;

        setTotal(res.total);
        setPage(res.page);
        setHasMore(res.hasMore);

        if (mode === 'replace') {
          setItems(res.items);
        } else {
          // Deduplicate by id when appending batches
          setItems((prev) => {
            const seen = new Set(prev.map((a) => a.id));
            const uniqueNext = res.items.filter((a) => !seen.has(a.id));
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

        const message =
          err instanceof ApiError
            ? err.message
            : t.samadhan.errorDescription;

        if (mode === 'replace') {
          setErrorMessage(message);
          setItems([]);
          setTotal(0);
          setHasMore(false);
        } else {
          setLoadMoreError(message);
        }
      } finally {
        if (currentRequestId === requestIdRef.current) {
          isFetchingRef.current = false;
          setIsInitialLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [
      appliedQuery,
      selectedCategory,
      selectedSession,
      dateFrom,
      dateTo,
      sortOrder,
      t.samadhan.errorDescription,
    ]
  );

  // Reset pagination to page 1 and fetch whenever search/filters/sort change
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    void fetchBatch(1, 'replace');

    return () => {
      activeControllerRef.current?.abort();
    };
  }, [fetchBatch, retryCounter]);

  // Intersection Observer for automatic infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || isInitialLoading || isLoadingMore || errorMessage || loadMoreError) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (
          entry?.isIntersecting &&
          hasMore &&
          !isFetchingRef.current
        ) {
          void fetchBatch(page + 1, 'append');
        }
      },
      { rootMargin: '240px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    hasMore,
    isInitialLoading,
    isLoadingMore,
    errorMessage,
    loadMoreError,
    page,
    fetchBatch,
  ]);

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (selectedSession ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0) +
    (sortOrder !== 'newest' ? 1 : 0);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Apply immediately when user submits before the debounce timer elapses
    const trimmed = searchInput.trim();
    if (trimmed !== appliedQuery) {
      setAppliedQuery(trimmed);
    } else {
      setRetryCounter((c) => c + 1);
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setAppliedQuery('');
    setSelectedCategory('');
    setSelectedSession('');
    setDateFrom('');
    setDateTo('');
    setSortOrder('newest');
    lastWrittenSearchRef.current = '';
    setSearchParams({}, { replace: true });
  };

  const handleRetryInitial = () => {
    setRetryCounter((c) => c + 1);
  };

  const handleLoadMore = () => {
    if (!hasMore || isFetchingRef.current) return;
    void fetchBatch(page + 1, 'append');
  };

  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Sort Order */}
      <div>
        <label
          htmlFor="samadhan-sort-filter"
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-maroon"
        >
          <ArrowDownUp className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
          <span>{language === 'hi' ? 'क्रमबद्ध करें' : 'Sort By'}</span>
        </label>
        <select
          id="samadhan-sort-filter"
          value={sortOrder}
          onChange={(e) =>
            setSortOrder(e.target.value === 'oldest' ? 'oldest' : 'newest')
          }
          className="mt-2.5 block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 text-sm leading-normal text-brown focus:border-maroon focus:bg-surface focus:outline-none"
        >
          <option value="newest">
            {language === 'hi' ? 'नवीनतम पहले' : 'Newest First'}
          </option>
          <option value="oldest">
            {language === 'hi' ? 'सबसे पुराने पहले' : 'Oldest First'}
          </option>
        </select>
      </div>

      {/* Category Dropdown */}
      {categories.length > 0 && (
        <div className="border-t border-brown/10 pt-5">
          <label
            htmlFor="samadhan-category-filter"
            className="block text-xs font-bold uppercase tracking-wider text-maroon"
          >
            {t.samadhan.categoryLabel}
          </label>
          <select
            id="samadhan-category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="mt-2.5 block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 text-sm leading-normal text-brown focus:border-maroon focus:bg-surface focus:outline-none"
          >
            <option value="">{t.samadhan.allCategories}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {pickText(cat.name)}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Session Dropdown (Oct 2026 onward) */}
      <div className="border-t border-brown/10 pt-5">
        <label
          htmlFor="samadhan-session-filter"
          className="block text-xs font-bold uppercase tracking-wider text-maroon"
        >
          {t.samadhan.sessionLabel}
        </label>
        <select
          id="samadhan-session-filter"
          value={selectedSession}
          onChange={(e) => setSelectedSession(e.target.value)}
          className="mt-2.5 block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 text-sm leading-normal text-brown focus:border-maroon focus:bg-surface focus:outline-none"
        >
          <option value="">{t.samadhan.allSessions}</option>
          {sessions.map((ses) => (
            <option key={ses.id} value={ses.id}>
              {pickText(ses.title)}
            </option>
          ))}
        </select>
      </div>

      {/* Date Range Inputs */}
      <div className="border-t border-brown/10 pt-5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-maroon">
          {t.samadhan.dateRangeLabel}
        </h3>
        <div className="mt-2.5 space-y-3">
          <div>
            <label
              htmlFor="samadhan-date-from"
              className="block text-xs font-medium text-brown/75"
            >
              {t.samadhan.dateFromLabel}
            </label>
            <input
              id="samadhan-date-from"
              type="date"
              min="2026-10-01"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1 block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 font-['Inter'] text-xs text-brown focus:border-maroon focus:bg-surface focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="samadhan-date-to"
              className="block text-xs font-medium text-brown/75"
            >
              {t.samadhan.dateToLabel}
            </label>
            <input
              id="samadhan-date-to"
              type="date"
              min="2026-10-01"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1 block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 font-['Inter'] text-xs text-brown focus:border-maroon focus:bg-surface focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Clear Filters Button */}
      <div className="border-t border-brown/10 pt-5">
        <button
          type="button"
          onClick={handleClearFilters}
          disabled={activeFilterCount === 0 && !searchInput.trim()}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded border border-brown/25 bg-surface px-3.5 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.samadhan.clearFilters}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-cream py-8 text-brown sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Title & Prominent Top Search Bar */}
        <div className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7">
          <h1
            className={`text-2xl font-bold text-maroon sm:text-3xl ${
              language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
            }`}
          >
            {t.samadhan.title}
          </h1>
          <p className="mt-1.5 text-sm text-brown/80">{t.samadhan.subtitle}</p>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brown/50"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.samadhan.searchPlaceholder}
                aria-label={t.samadhan.searchPlaceholder}
                className="w-full rounded border border-saffron/40 bg-cream/60 py-2.5 pr-4 pl-10 text-sm text-brown placeholder:text-brown/50 focus:border-maroon focus:bg-surface focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded border border-maroon bg-maroon px-6 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>{t.samadhan.searchButton}</span>
            </button>
          </form>
        </div>

        {/* Mobile Quick Controls & Filters Drawer Button (< lg) */}
        <div className="mt-5 flex items-center justify-between gap-2.5 lg:hidden">
          <select
            aria-label={language === 'hi' ? 'क्रमबद्ध करें' : 'Sort By'}
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value === 'oldest' ? 'oldest' : 'newest')
            }
            className="rounded border border-saffron/40 bg-surface px-3 py-1.5 text-xs font-medium text-brown focus:border-maroon focus:outline-none"
          >
            <option value="newest">
              {language === 'hi' ? 'नवीनतम पहले' : 'Newest First'}
            </option>
            <option value="oldest">
              {language === 'hi' ? 'सबसे पुराने पहले' : 'Oldest First'}
            </option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded border border-saffron/45 bg-surface px-3.5 py-1.5 text-xs font-semibold text-maroon transition-colors hover:border-maroon"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.samadhan.openFiltersButton}</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-maroon px-1 font-['Inter'] text-[10px] text-surface">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Main Content Grid: Desktop Left Sidebar + Right Results */}
        <div className="mt-6 flex flex-col gap-7 lg:flex-row lg:items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden w-72 shrink-0 rounded-lg border border-saffron/30 bg-surface p-5 lg:block">
            <div className="flex items-center justify-between border-b border-brown/10 pb-3.5">
              <h2 className="text-sm font-bold text-brown">
                {t.samadhan.filtersTitle}
              </h2>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-cream px-2 py-0.5 font-['Inter'] text-xs font-semibold text-maroon">
                  {activeFilterCount}
                </span>
              )}
            </div>
            <div className="mt-5">{renderFilterControls()}</div>
          </aside>

          {/* Right Column: Result Count, States, Cards & Infinite Scroll */}
          <div className="min-w-0 flex-1">
            {/* Error State Banner with Retry Button */}
            {errorMessage && (
              <div
                role="alert"
                className="mb-6 flex flex-col items-start justify-between gap-4 rounded-lg border border-maroon/40 bg-surface p-5 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-maroon"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-sm font-bold text-maroon">
                      {t.samadhan.errorTitle}
                    </h2>
                    <p className="mt-1 text-xs text-brown/80">{errorMessage}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRetryInitial}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.samadhan.retryButton}</span>
                </button>
              </div>
            )}

            {/* Result Count Bar */}
            {!errorMessage && !isInitialLoading && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-brown/80">
                <p>
                  {t.samadhan.showingCount}{' '}
                  <strong className="font-['Inter'] font-semibold text-maroon">
                    {items.length}
                  </strong>{' '}
                  {language === 'hi' ? 'में से' : 'of'}{' '}
                  <strong className="font-['Inter'] font-semibold text-maroon">
                    {total}
                  </strong>{' '}
                  {total === 1
                    ? t.samadhan.resultsSingular
                    : t.samadhan.resultsPlural}
                  {appliedQuery && (
                    <span className="ml-1.5 text-brown/65">
                      — &ldquo;{appliedQuery}&rdquo;
                    </span>
                  )}
                </p>

                {(activeFilterCount > 0 || appliedQuery) && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="text-xs font-semibold text-maroon hover:underline"
                  >
                    {t.samadhan.clearFilters}
                  </button>
                )}
              </div>
            )}

            {/* Initial Loading Skeleton State */}
            {!errorMessage && isInitialLoading && (
              <div aria-busy="true" aria-label={t.samadhan.loadingLabel}>
                <AnswerSkeletonGrid count={4} />
              </div>
            )}

            {/* Empty State */}
            {!errorMessage && !isInitialLoading && items.length === 0 && (
              <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center sm:p-10">
                <h2 className="text-lg font-bold text-maroon sm:text-xl">
                  {t.samadhan.emptyTitle}
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-sm text-brown/80">
                  {t.samadhan.emptyDescription}
                </p>

                {/* Submit This as a New Jigyasa CTA */}
                <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    to={
                      appliedQuery
                        ? `/submit?q=${encodeURIComponent(appliedQuery)}`
                        : '/submit'
                    }
                    className="inline-flex items-center justify-center rounded border border-maroon bg-maroon px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
                  >
                    {t.samadhan.emptySubmitCta}
                  </Link>
                  {(activeFilterCount > 0 || appliedQuery) && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="inline-flex items-center justify-center rounded border border-brown/30 bg-surface px-5 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
                    >
                      {t.samadhan.clearFilters}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 2-column Desktop / 1-column Mobile Grid of Answer Cards */}
            {!errorMessage && !isInitialLoading && items.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {items.map((answer) => (
                    <AnswerCard
                      key={answer.id}
                      answer={answer}
                      category={categoryMap.get(answer.categoryId)}
                    />
                  ))}
                </div>

                {/* Next Batch Skeleton Loader */}
                {isLoadingMore && (
                  <div
                    className="mt-6"
                    aria-busy="true"
                    aria-label={t.samadhan.loadingLabel}
                  >
                    <AnswerSkeletonGrid count={2} />
                  </div>
                )}

                {/* Next Batch Error Retry */}
                {loadMoreError && (
                  <div
                    role="alert"
                    className="mt-6 flex flex-col items-center justify-between gap-3 rounded-lg border border-maroon/35 bg-surface px-5 py-4 sm:flex-row"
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
                      <span>{t.samadhan.retryButton}</span>
                    </button>
                  </div>
                )}

                {/* Intersection Observer Sentinel & Accessible Load More Fallback */}
                <div ref={sentinelRef} className="mt-8 flex justify-center">
                  {hasMore && !isLoadingMore && !loadMoreError && (
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      className="inline-flex items-center gap-2 rounded border border-saffron/45 bg-surface px-5 py-2.5 text-xs font-semibold text-maroon transition-colors hover:border-maroon hover:bg-cream"
                    >
                      <span>
                        {language === 'hi'
                          ? 'और समाधान लोड करें'
                          : 'Load More Answers'}
                      </span>
                    </button>
                  )}

                  {isLoadingMore && (
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-brown/70">
                      <Loader2
                        className="h-4 w-4 animate-spin text-maroon"
                        aria-hidden="true"
                      />
                      <span>{t.samadhan.loadingLabel}</span>
                    </span>
                  )}

                  {!hasMore && total > PAGE_SIZE && (
                    <p className="text-xs font-medium text-brown/60">
                      {language === 'hi'
                        ? `सभी ${total} सत्यापित समाधान प्रदर्शित हो चुके हैं।`
                        : `All ${total} verified answers loaded.`}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t.samadhan.filtersTitle}
        >
          <div
            className="fixed inset-0 bg-brown/40"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 right-0 flex w-80 max-w-[90vw] flex-col border-l border-saffron/30 bg-surface">
            <div className="flex h-16 items-center justify-between border-b border-saffron/25 px-5">
              <h2 className="text-base font-bold text-maroon">
                {t.samadhan.filtersTitle}
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label={t.samadhan.closeFiltersLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded border border-saffron/35 text-brown hover:text-maroon"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {renderFilterControls()}
            </div>
            <div className="border-t border-saffron/25 p-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded border border-maroon bg-maroon px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
              >
                {t.samadhan.applyFiltersButton} ({total})
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
