import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  Loader2,
  Printer,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useDebounce } from '../../hooks/useDebounce';
import { api, ApiError } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';
import type { Submission } from '../../types';

type StatusFilter =
  | 'all'
  | 'pending'
  | 'reviewed'
  | 'shortlisted'
  | 'answered'
  | 'archived';
type SortOrder = 'newest' | 'oldest';

const PAGE_SIZE = 10;

function SubmissionSkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-lg border border-saffron/25 bg-surface p-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-4 w-44 rounded bg-cream" />
            <div className="h-5 w-20 rounded-full bg-cream" />
          </div>
          <div className="mt-3 h-4 w-full rounded bg-cream/85" />
          <div className="mt-1.5 h-4 w-3/4 rounded bg-cream/85" />
          <div className="mt-3 flex items-center justify-between border-t border-brown/10 pt-3">
            <div className="h-3.5 w-32 rounded bg-cream" />
            <div className="h-6 w-28 rounded bg-cream" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminSubmissionsPage() {
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const debouncedSearch = useDebounce(searchQuery.trim(), 350);

  // Server-backed paginated state
  const [items, setItems] = useState<Submission[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const selectAllRef = useRef<HTMLInputElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const requestIdRef = useRef(0);
  const activeControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);

  const fetchBatch = useCallback(
    async (targetPage: number, mode: 'replace' | 'append') => {
      if (mode === 'append' && isFetchingRef.current) {
        return;
      }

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
        const res = await api.admin.getSubmissions(
          {
            q: debouncedSearch || undefined,
            status: statusFilter !== 'all' ? statusFilter : undefined,
            dateFrom: dateFrom || undefined,
            dateTo: dateTo || undefined,
            sort: sortOrder,
            page: targetPage,
            limit: PAGE_SIZE,
          },
          { signal: controller.signal }
        );

        if (currentRequestId !== requestIdRef.current) return;

        setTotal(res.total);
        setPage(res.page);
        setHasMore(res.hasMore);

        if (mode === 'replace') {
          setItems(res.items);
        } else {
          setItems((prev) => {
            const seen = new Set(prev.map((s) => s.id));
            const uniqueNext = res.items.filter((s) => !seen.has(s.id));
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
            : language === 'hi'
              ? 'जिज्ञासा सूची लोड करने में त्रुटि हुई।'
              : 'Failed to load Jigyasa submissions.';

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
    [debouncedSearch, statusFilter, dateFrom, dateTo, sortOrder, language]
  );

  // Reset pagination whenever search, status, date range, or sort change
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
    if (
      !sentinel ||
      !hasMore ||
      isInitialLoading ||
      isLoadingMore ||
      errorMessage ||
      loadMoreError
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && hasMore && !isFetchingRef.current) {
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

  const loadedIds = useMemo(() => items.map((s) => s.id), [items]);

  const selectedInLoaded = useMemo(
    () => loadedIds.filter((id) => selectedIds.includes(id)),
    [loadedIds, selectedIds]
  );

  const allLoadedSelected =
    loadedIds.length > 0 && selectedInLoaded.length === loadedIds.length;
  const someLoadedSelected =
    selectedInLoaded.length > 0 && !allLoadedSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someLoadedSelected;
    }
  }, [someLoadedSelected]);

  const toggleSelectAll = () => {
    if (allLoadedSelected) {
      setSelectedIds((prev) => prev.filter((id) => !loadedIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...loadedIds])));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkPrint = () => {
    if (selectedIds.length === 0) return;
    const query = encodeURIComponent(selectedIds.join(','));
    navigate(`/admin/submissions/print?ids=${query}`, {
      state: { selectedIds },
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setDateFrom('');
    setDateTo('');
    setSortOrder('newest');
  };

  const handleLoadMore = () => {
    if (!hasMore || isFetchingRef.current) return;
    void fetchBatch(page + 1, 'append');
  };

  const statusTabs: Array<{ value: StatusFilter; label: string }> = [
    { value: 'all', label: t.admin.statuses.all },
    { value: 'pending', label: t.admin.statuses.pending },
    { value: 'reviewed', label: t.admin.statuses.reviewed },
    { value: 'archived', label: t.admin.statuses.archived },
  ];

  const hasSelected = selectedIds.length > 0;
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    Boolean(dateFrom) ||
    Boolean(dateTo) ||
    sortOrder !== 'newest';

  return (
    <div
      className={`mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 ${
        hasSelected ? 'pb-24 lg:pb-8' : ''
      }`}
    >
      {/* Filter Bar (Category filter removed; preserves Search, Status, Date Range & Sort) */}
      <div className="rounded-lg border border-saffron/30 bg-surface p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-12 lg:items-center">
          {/* Search Input */}
          <div className="relative lg:col-span-5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-brown/50"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.admin.submissions.searchPlaceholder}
              aria-label={t.admin.submissions.searchPlaceholder}
              className="w-full rounded border border-saffron/40 bg-cream/60 py-2 pr-4 pl-10 text-sm leading-normal text-brown placeholder:text-brown/50 focus:border-maroon focus:bg-surface focus:outline-none"
            />
          </div>

          {/* Date From */}
          <div className="lg:col-span-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label={t.samadhan.dateFromLabel}
              className="block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 font-['Inter'] text-xs text-brown focus:border-maroon focus:bg-surface focus:outline-none"
            />
          </div>

          {/* Date To */}
          <div className="lg:col-span-2">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label={t.samadhan.dateToLabel}
              className="block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 font-['Inter'] text-xs text-brown focus:border-maroon focus:bg-surface focus:outline-none"
            />
          </div>

          {/* Sort Order */}
          <div className="lg:col-span-3">
            <select
              value={sortOrder}
              onChange={(e) =>
                setSortOrder(e.target.value === 'oldest' ? 'oldest' : 'newest')
              }
              aria-label={language === 'hi' ? 'क्रमबद्ध करें' : 'Sort By'}
              className="block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 text-sm leading-normal text-brown focus:border-maroon focus:bg-surface focus:outline-none"
            >
              <option value="newest">
                {language === 'hi' ? 'नवीनतम पहले' : 'Newest First'}
              </option>
              <option value="oldest">
                {language === 'hi' ? 'सबसे पुराने पहले' : 'Oldest First'}
              </option>
            </select>
          </div>
        </div>

        {/* Status Filter Pills & Count */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brown/10 pt-3.5">
          <div
            role="group"
            aria-label={t.admin.submissions.colStatus}
            className="flex flex-wrap items-center gap-2"
          >
            {statusTabs.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  aria-pressed={active}
                  className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-maroon bg-maroon text-surface'
                      : 'border-saffron/40 bg-cream text-brown hover:border-maroon hover:text-maroon'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isInitialLoading && !errorMessage && (
              <span className="text-xs font-medium text-brown/75">
                {language === 'hi'
                  ? `कुल ${total} में से ${items.length} प्रदर्शित`
                  : `Showing ${items.length} of ${total}`}
              </span>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-maroon hover:underline"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{t.admin.submissions.resetFilters}</span>
              </button>
            )}

            {/* Mobile Select All convenience checkbox */}
            {items.length > 0 && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-brown lg:hidden">
                <input
                  type="checkbox"
                  checked={allLoadedSelected}
                  onChange={toggleSelectAll}
                  aria-label={t.admin.submissions.selectAllAria}
                  className="h-4 w-4 rounded border-saffron/60 accent-maroon"
                />
                <span>{t.admin.submissions.selectAllAria}</span>
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Highlighted Bulk Action Bar when 1+ rows selected */}
      {hasSelected && (
        <div
          role="region"
          aria-live="polite"
          className="flex flex-col items-start justify-between gap-3 rounded-lg border border-saffron/60 bg-surface px-4 py-3.5 shadow-sm sm:flex-row sm:items-center sm:px-5"
        >
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-maroon">
            <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-maroon px-2 font-['Inter'] text-xs font-bold text-surface">
              {selectedIds.length}
            </span>
            <span>
              {selectedIds.length} {t.admin.submissions.selectedCountLabel} —{' '}
              {t.admin.submissions.bulkPrintActionLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="inline-flex items-center gap-1 rounded border border-brown/25 bg-surface px-3 py-1.5 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.submissions.clearSelection}</span>
            </button>
            <button
              type="button"
              onClick={handleBulkPrint}
              className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-1.5 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.submissions.bulkPrintButton}</span>
            </button>
          </div>
        </div>
      )}

      {/* Error State */}
      {errorMessage && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-lg border border-maroon/40 bg-surface p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold text-maroon">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setRetryCounter((c) => c + 1)}
            className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface hover:bg-maroon/90"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.samadhan.retryButton}</span>
          </button>
        </div>
      )}

      {/* Initial Loading Skeleton */}
      {!errorMessage && isInitialLoading && <SubmissionSkeletonRows count={5} />}

      {/* Empty State */}
      {!errorMessage && !isInitialLoading && items.length === 0 && (
        <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
          <h2 className="text-base font-bold text-maroon">
            {t.admin.submissions.emptyTitle}
          </h2>
          <p className="mt-1.5 text-sm text-brown/75">
            {t.admin.submissions.emptyDescription}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.submissions.resetFilters}</span>
            </button>
          )}
        </div>
      )}

      {/* Loaded Submissions Table & Cards */}
      {!errorMessage && !isInitialLoading && items.length > 0 && (
        <>
          {/* Desktop Table (lg+) */}
          <div className="hidden overflow-hidden rounded-lg border border-saffron/30 bg-surface lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-brown/10 bg-cream/70 text-xs font-semibold uppercase tracking-wider text-brown/75">
                    <th className="w-12 px-4 py-3.5">
                      <input
                        ref={selectAllRef}
                        type="checkbox"
                        checked={allLoadedSelected}
                        onChange={toggleSelectAll}
                        aria-label={t.admin.submissions.selectAllAria}
                        className="h-4 w-4 rounded border-saffron/60 accent-maroon"
                      />
                    </th>
                    <th className="px-4 py-3.5">
                      {t.admin.submissions.colSubmitter}
                    </th>
                    <th className="px-4 py-3.5">
                      {t.admin.submissions.colQuestionPreview}
                    </th>
                    <th className="px-4 py-3.5">
                      {t.admin.submissions.colDate}
                    </th>
                    <th className="px-4 py-3.5">
                      {t.admin.submissions.colStatus}
                    </th>
                    <th className="px-5 py-3.5 text-right">
                      {t.admin.submissions.colActions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brown/10">
                  {items.map((sub) => {
                    const isChecked = selectedIds.includes(sub.id);

                    return (
                      <tr
                        key={sub.id}
                        className={`transition-colors ${
                          isChecked ? 'bg-cream/80' : 'hover:bg-cream/40'
                        }`}
                      >
                        <td className="px-4 py-4 align-top">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleRow(sub.id)}
                            aria-label={`${t.admin.submissions.selectRowAria} ${sub.referenceCode}`}
                            className="mt-1 h-4 w-4 rounded border-saffron/60 accent-maroon"
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 align-top">
                          <p className="font-semibold text-brown">{sub.name}</p>
                          <p className="mt-0.5 text-xs text-brown/70">
                            {sub.address}
                          </p>
                          <p className="mt-0.5 font-['Inter'] text-[11px] font-medium text-maroon/80">
                            {sub.referenceCode}
                          </p>
                        </td>
                        <td className="max-w-lg px-4 py-4 align-top">
                          <p className="line-clamp-2 text-sm text-brown/90">
                            {sub.question}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 align-top text-xs text-brown/75">
                          {formatDate(sub.submittedAt, language)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 align-top">
                          <StatusBadge status={sub.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 align-top text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/admin/submissions/${sub.id}`}
                              className="inline-flex items-center gap-1 rounded border border-maroon/30 bg-surface px-2.5 py-1 text-xs font-semibold text-maroon transition-colors hover:border-maroon hover:bg-maroon hover:text-surface"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.admin.submissions.viewLabel}</span>
                            </Link>
                            <Link
                              to={`/admin/submissions/print?ids=${encodeURIComponent(
                                sub.id
                              )}`}
                              className="inline-flex items-center gap-1 rounded border border-saffron/45 bg-cream px-2.5 py-1 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
                            >
                              <Printer
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>{t.admin.submissions.printLabel}</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Selectable Cards (< lg) */}
          <div className="space-y-3.5 lg:hidden">
            {items.map((sub) => {
              const isChecked = selectedIds.includes(sub.id);

              return (
                <article
                  key={sub.id}
                  className={`rounded-lg border bg-surface p-4 transition-colors ${
                    isChecked ? 'border-maroon' : 'border-saffron/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <label className="flex min-w-0 cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleRow(sub.id)}
                        aria-label={`${t.admin.submissions.selectRowAria} ${sub.referenceCode}`}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-saffron/60 accent-maroon"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-brown">
                          {sub.name}
                        </p>
                        <p className="truncate text-xs text-brown/70">
                          {sub.address} •{' '}
                          <span className="font-['Inter'] font-semibold text-maroon">
                            {sub.referenceCode}
                          </span>
                        </p>
                      </div>
                    </label>
                    <StatusBadge status={sub.status} />
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-brown/90">
                    {sub.question}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brown/10 pt-3 text-xs">
                    <span className="text-brown/70">
                      {formatDate(sub.submittedAt, language)}
                    </span>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/admin/submissions/${sub.id}`}
                        className="inline-flex items-center gap-1 rounded border border-maroon/30 bg-surface px-2.5 py-1 font-semibold text-maroon hover:bg-maroon hover:text-surface"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.admin.submissions.viewLabel}</span>
                      </Link>
                      <Link
                        to={`/admin/submissions/print?ids=${encodeURIComponent(
                          sub.id
                        )}`}
                        className="inline-flex items-center gap-1 rounded border border-saffron/45 bg-cream px-2.5 py-1 font-semibold text-brown hover:border-maroon hover:text-maroon"
                      >
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.admin.submissions.printLabel}</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Loading More Skeleton */}
          {isLoadingMore && (
            <div className="mt-4">
              <SubmissionSkeletonRows count={2} />
            </div>
          )}

          {/* Load More Error */}
          {loadMoreError && (
            <div
              role="alert"
              className="flex flex-col items-center justify-between gap-3 rounded-lg border border-maroon/35 bg-surface px-4 py-3 sm:flex-row"
            >
              <p className="text-xs font-medium text-maroon">{loadMoreError}</p>
              <button
                type="button"
                onClick={handleLoadMore}
                className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-3.5 py-1.5 text-xs font-semibold text-surface hover:bg-maroon/90"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.samadhan.retryButton}</span>
              </button>
            </div>
          )}

          {/* Intersection Observer Sentinel & Load More Fallback */}
          <div ref={sentinelRef} className="flex justify-center pt-2">
            {hasMore && !isLoadingMore && !loadMoreError && (
              <button
                type="button"
                onClick={handleLoadMore}
                className="inline-flex items-center gap-2 rounded border border-saffron/45 bg-surface px-5 py-2 text-xs font-semibold text-maroon transition-colors hover:border-maroon hover:bg-cream"
              >
                <span>
                  {language === 'hi'
                    ? 'और जिज्ञासाएँ लोड करें'
                    : 'Load More Submissions'}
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
                  ? `सभी ${total} जिज्ञासाएँ लोड हो चुकी हैं।`
                  : `All ${total} submissions loaded.`}
              </p>
            )}
          </div>
        </>
      )}

      {/* Mobile Sticky Bottom "Print Selected (X)" Bar */}
      {hasSelected && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-saffron/45 bg-surface px-4 py-3 shadow-sm lg:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs font-semibold text-brown/80 hover:text-maroon"
            >
              {t.admin.submissions.clearSelection}
            </button>
            <button
              type="button"
              onClick={handleBulkPrint}
              className="inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-4 py-2 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>
                {t.admin.submissions.printSelectedMobile} ({selectedIds.length})
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
