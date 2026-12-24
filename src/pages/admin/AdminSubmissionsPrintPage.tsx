import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Loader2, Printer } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api } from '../../services/api';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { formatDate } from '../../utils/format';
import type { Submission } from '../../types';

interface PrintLocationState {
  selectedIds?: string[];
}

export function AdminSubmissionsPrintPage() {
  const { language, t, pickText } = useLanguage();
  const { submissions, categories } = useAdminData();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [fetchedItems, setFetchedItems] = useState<Submission[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const requestedIds = useMemo(() => {
    const idsParam = searchParams.get('ids');
    const state = (location.state as PrintLocationState | null) ?? null;

    if (idsParam) {
      return idsParam
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
    }
    if (state?.selectedIds && state.selectedIds.length > 0) {
      return state.selectedIds;
    }
    return [];
  }, [searchParams, location.state]);

  // Fetch directly from API when requested IDs are not all present in context
  useEffect(() => {
    if (requestedIds.length === 0) {
      setFetchedItems(null);
      return;
    }
    const allInContext = requestedIds.every((id) =>
      submissions.some((s) => s.id === id)
    );
    if (allInContext) {
      setFetchedItems(null);
      return;
    }

    let active = true;
    setIsLoading(true);
    api.admin
      .getSubmissions({ ids: requestedIds.join(','), limit: 100 })
      .then((res) => {
        if (active) setFetchedItems(res.items);
      })
      .catch(() => {
        if (active) setFetchedItems([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestedIds, submissions]);

  const selectedSubmissions = useMemo(() => {
    const source = fetchedItems ?? submissions;
    if (requestedIds.length === 0) {
      return source.filter((s) => s.status !== 'archived');
    }
    return requestedIds
      .map((id) => source.find((s) => s.id === id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [requestedIds, fetchedItems, submissions]);

  const now = useMemo(() => new Date(), []);
  const printDate = formatDate(now.toISOString(), language);
  const batchId = useMemo(() => {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const count = String(selectedSubmissions.length).padStart(2, '0');
    return `JS-BATCH-${y}${m}${d}-${count}`;
  }, [now, selectedSubmissions.length]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-full bg-[#EFECE4] pb-12 print:bg-surface print:pb-0">
      {/* Top Non-Printable Toolbar */}
      <div className="border-b border-saffron/30 bg-surface px-4 py-3.5 sm:px-6 lg:px-8 print:hidden">
        <div className="mx-auto flex max-w-[210mm] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/submissions"
              className="text-sm font-semibold text-maroon hover:underline"
            >
              {t.admin.print.backToSubmissions}
            </Link>
            <span className="rounded-full border border-saffron/40 bg-cream px-3 py-0.5 text-xs font-semibold text-brown">
              <span className="font-['Inter'] font-bold text-maroon">
                {selectedSubmissions.length}
              </span>{' '}
              {t.admin.print.selectedIndicator}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <LanguageSwitcher />
            <button
              type="button"
              onClick={handlePrint}
              disabled={selectedSubmissions.length === 0}
              className="inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{t.admin.print.printButton}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Centered A4 Printable Sheet */}
      <div className="px-3 pt-6 sm:px-6 print:p-0">
        <div className="mx-auto w-full max-w-[210mm] border border-brown/15 bg-surface p-5 text-brown shadow-sm sm:p-10 print:max-w-none print:border-0 print:p-0 print:shadow-none">
          {/* Institutional Header */}
          <header className="border-b-2 border-maroon pb-5">
            <div className="text-center">
              <h1 className="text-xl font-bold tracking-wide text-maroon sm:text-2xl">
                <span className="font-['Inter']">JIGYASA SAMADHAN</span> —{' '}
                <span className="font-['Noto_Sans_Devanagari']">
                  जिज्ञासा समाधान
                </span>
              </h1>
              <p className="mt-1 text-xs font-medium text-brown/75">
                {t.admin.print.sheetSubtitle}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 border-t border-saffron/40 pt-3 text-xs sm:grid-cols-3">
              <div>
                <span className="font-semibold text-brown/70">
                  {t.admin.print.batchIdLabel}:{' '}
                </span>
                <span className="font-['Inter'] font-bold text-brown">
                  {batchId}
                </span>
              </div>
              <div className="sm:text-center">
                <span className="font-semibold text-brown/70">
                  {t.admin.print.printDateLabel}:{' '}
                </span>
                <span className="font-semibold text-brown">{printDate}</span>
              </div>
              <div className="sm:text-right">
                <span className="font-semibold text-brown/70">
                  {t.admin.print.totalCountLabel}:{' '}
                </span>
                <span className="font-['Inter'] font-bold text-maroon">
                  {selectedSubmissions.length}
                </span>
              </div>
            </div>
          </header>

          {/* Numbered Submission Blocks */}
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-brown/75">
              <Loader2 className="h-4 w-4 animate-spin text-maroon" aria-hidden="true" />
              <span>{t.samadhan.loadingLabel}</span>
            </div>
          ) : selectedSubmissions.length === 0 ? (
            <div className="py-12 text-center text-sm text-brown/75">
              {t.admin.print.emptyNotice}
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {selectedSubmissions.map((sub, idx) => {
                const num = String(idx + 1).padStart(2, '0');
                const cat = sub.category
                  ? categoryMap.get(sub.category)
                  : undefined;

                return (
                  <article
                    key={sub.id}
                    className="print-avoid-break break-inside-avoid rounded border border-brown/25 bg-surface p-4 sm:p-5"
                  >
                    {/* Block Header: Number, Submitter & City, Reference ID */}
                    <div className="flex flex-col justify-between gap-2 border-b border-brown/15 pb-3 sm:flex-row sm:items-start">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-['Inter'] text-base font-bold text-maroon">
                          {num}.
                        </span>
                        <div>
                          <h2 className="text-sm font-bold text-brown sm:text-base">
                            {sub.name}
                          </h2>
                          <p className="text-xs text-brown/75">{sub.address}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs sm:justify-end">
                        <span className="rounded border border-brown/25 px-2 py-0.5 font-['Inter'] font-semibold text-brown">
                          {sub.referenceCode}
                        </span>
                        {cat && (
                          <span className="rounded border border-saffron/55 bg-cream px-2 py-0.5 font-medium text-brown print:bg-surface">
                            {pickText(cat.name)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Full Question Text */}
                    <div className="mt-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-brown/65">
                        {t.admin.print.questionLabel}
                      </p>
                      <p className="mt-1 text-sm leading-[1.7] text-brown sm:text-base">
                        {sub.question}
                      </p>
                    </div>

                    {/* Blank Physical Notes Box */}
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-brown/80">
                        {t.admin.print.notesBoxLabel}
                      </p>
                      <div className="mt-1.5 min-h-[96px] rounded border border-brown/35 bg-surface p-2" />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
