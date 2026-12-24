import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ExternalLink,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Video,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';

type SessionFilter = 'all' | 'published' | 'draft';

export function AdminSessionsPage() {
  const { language, t } = useLanguage();
  const { sessions, answers } = useAdminData();

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [statusFilter, setStatusFilter] = useState<SessionFilter>('all');

  const qaCountBySession = useMemo(() => {
    const map = new Map<string, number>();
    for (const ans of answers) {
      map.set(ans.sessionId, (map.get(ans.sessionId) ?? 0) + 1);
    }
    return map;
  }, [answers]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((ses) => {
      if (statusFilter !== 'all' && ses.status !== statusFilter) {
        return false;
      }
      if (dateFrom && ses.date < dateFrom) {
        return false;
      }
      if (q) {
        const haystack = [
          ses.title.hi,
          ses.title.en,
          ses.code,
          ses.youtubeVideoId,
          ses.youtubeUrl,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [sessions, searchQuery, dateFrom, statusFilter]);

  const statusTabs: Array<{ value: SessionFilter; label: string }> = [
    { value: 'all', label: t.admin.statuses.all },
    { value: 'published', label: t.admin.statuses.published },
    { value: 'draft', label: t.admin.statuses.draft },
  ];

  const handleReset = () => {
    setSearchQuery('');
    setDateFrom('');
    setStatusFilter('all');
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Top Bar: + Create Session, Search, Date Filter (Oct 2026+), Status Pills */}
      <div className="rounded-lg border border-saffron/30 bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            {/* Search by title or YouTube ID */}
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
                    ? 'सत्र शीर्षक या यूट्यूब आईडी से खोजें...'
                    : 'Search by session title or YouTube ID...'
                }
                aria-label={
                  language === 'hi'
                    ? 'सत्र खोजें'
                    : 'Search sessions by title or YouTube ID'
                }
                className="w-full rounded border border-saffron/40 bg-cream/60 py-2 pr-4 pl-10 text-sm leading-normal text-brown placeholder:text-brown/50 focus:border-maroon focus:bg-surface focus:outline-none"
              />
            </div>

            {/* Date Filter (October 2026 onward) */}
            <div className="sm:w-48">
              <input
                type="date"
                min="2026-10-01"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label={
                  language === 'hi'
                    ? 'तिथि फ़िल्टर (अक्टूबर 2026 से)'
                    : 'Filter from date (October 2026 onward)'
                }
                className="block w-full rounded border border-saffron/40 bg-cream/60 px-3 py-2 font-['Inter'] text-sm leading-normal text-brown focus:border-maroon focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <Link
            to="/admin/sessions/new"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'hi' ? 'नया सत्र बनाएँ' : 'Create Session'}
            </span>
          </Link>
        </div>

        {/* Status Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brown/10 pt-3.5">
          <div
            role="group"
            aria-label={
              language === 'hi' ? 'सत्र स्थिति फ़िल्टर' : 'Session status filter'
            }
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

          <span className="text-xs text-brown/70">
            {language === 'hi'
              ? `कुल ${filteredSessions.length} सत्र (अक्टूबर 2026 से)`
              : `${filteredSessions.length} sessions (Oct 2026 onward)`}
          </span>
        </div>
      </div>

      {/* Empty State */}
      {filteredSessions.length === 0 ? (
        <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
          <p className="text-base font-bold text-maroon">
            {language === 'hi'
              ? 'कोई सत्र मेल नहीं खाता'
              : 'No sessions matched your filters'}
          </p>
          <p className="mt-1 text-sm text-brown/75">
            {language === 'hi'
              ? 'कृपया फ़िल्टर रीसेट करें या नया सत्र जोड़ें।'
              : 'Try resetting your filters or create a new session.'}
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface hover:bg-maroon/90"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.admin.submissions.resetFilters}</span>
          </button>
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
                        ? 'सत्र शीर्षक (द्विभाषी)'
                        : 'Session Title (Bilingual)'}
                    </th>
                    <th className="px-4 py-3.5">
                      {language === 'hi' ? 'सत्र तिथि' : 'Session Date'}
                    </th>
                    <th className="px-4 py-3.5">
                      {language === 'hi' ? 'यूट्यूब संदर्भ' : 'YouTube URL'}
                    </th>
                    <th className="px-4 py-3.5 text-center">
                      {language === 'hi' ? 'संबद्ध प्रश्नोत्तर' : 'Linked Q&As'}
                    </th>
                    <th className="px-4 py-3.5">
                      {language === 'hi' ? 'स्थिति' : 'Status'}
                    </th>
                    <th className="px-5 py-3.5 text-right">
                      {language === 'hi' ? 'कार्य' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brown/10">
                  {filteredSessions.map((ses) => {
                    const qaCount = qaCountBySession.get(ses.id) ?? 0;
                    const primaryTitle =
                      language === 'hi' ? ses.title.hi : ses.title.en;
                    const secondaryTitle =
                      language === 'hi' ? ses.title.en : ses.title.hi;

                    return (
                      <tr
                        key={ses.id}
                        className="transition-colors hover:bg-cream/40"
                      >
                        <td className="max-w-md px-5 py-4 align-top">
                          <Link
                            to={`/admin/sessions/${ses.id}`}
                            className="font-bold text-maroon hover:underline"
                          >
                            {primaryTitle}
                          </Link>
                          <p className="mt-0.5 text-xs text-brown/70">
                            {secondaryTitle}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 align-top text-xs text-brown/85">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar
                              className="h-3.5 w-3.5 text-saffron"
                              aria-hidden="true"
                            />
                            <span>{formatDate(ses.date, language)}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 align-top">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron/40 bg-cream px-2.5 py-0.5 font-['Inter'] text-xs font-medium text-brown">
                            <Video
                              className="h-3 w-3 text-maroon"
                              aria-hidden="true"
                            />
                            <span className="max-w-[150px] truncate">
                              {ses.youtubeVideoId}
                            </span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-center align-top">
                          <span className="inline-flex h-6 min-w-[28px] items-center justify-center rounded-full border border-brown/15 bg-cream font-['Inter'] text-xs font-bold text-brown">
                            {qaCount}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 align-top">
                          <StatusBadge status={ses.status} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 align-top text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/admin/sessions/${ses.id}`}
                              className="inline-flex items-center gap-1 rounded border border-maroon/30 bg-surface px-2.5 py-1 text-xs font-semibold text-maroon transition-colors hover:border-maroon hover:bg-maroon hover:text-surface"
                            >
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>
                                {language === 'hi' ? 'विवरण' : 'Details'}
                              </span>
                            </Link>
                            <Link
                              to={`/admin/sessions/${ses.id}/edit`}
                              className="inline-flex items-center gap-1 rounded border border-saffron/45 bg-cream px-2.5 py-1 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
                            >
                              <Pencil
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>
                                {language === 'hi' ? 'संपादित' : 'Edit'}
                              </span>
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

          {/* Mobile Stacked Cards (< lg) */}
          <div className="space-y-3.5 lg:hidden">
            {filteredSessions.map((ses) => {
              const qaCount = qaCountBySession.get(ses.id) ?? 0;
              const primaryTitle =
                language === 'hi' ? ses.title.hi : ses.title.en;
              const secondaryTitle =
                language === 'hi' ? ses.title.en : ses.title.hi;

              return (
                <article
                  key={ses.id}
                  className="rounded-lg border border-saffron/30 bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/admin/sessions/${ses.id}`}
                        className="text-sm font-bold text-maroon hover:underline"
                      >
                        {primaryTitle}
                      </Link>
                      <p className="mt-0.5 text-xs text-brown/70">
                        {secondaryTitle}
                      </p>
                    </div>
                    <StatusBadge status={ses.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-brown/75">
                    <span className="inline-flex items-center gap-1">
                      <Calendar
                        className="h-3.5 w-3.5 text-saffron"
                        aria-hidden="true"
                      />
                      <span>{formatDate(ses.date, language)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-saffron/35 bg-cream px-2 py-0.5 font-['Inter'] text-[11px] font-medium text-brown">
                      <Video className="h-3 w-3 text-maroon" aria-hidden="true" />
                      <span>{ses.youtubeVideoId}</span>
                    </span>
                    <span className="font-semibold text-brown">
                      {qaCount} {language === 'hi' ? 'प्रश्नोत्तर' : 'Q&As'}
                    </span>
                  </div>

                  <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-brown/10 pt-3">
                    <Link
                      to={`/admin/sessions/${ses.id}`}
                      className="inline-flex items-center gap-1 rounded border border-maroon/30 bg-surface px-3 py-1.5 text-xs font-semibold text-maroon hover:bg-maroon hover:text-surface"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{language === 'hi' ? 'विवरण' : 'Details'}</span>
                    </Link>
                    <Link
                      to={`/admin/sessions/${ses.id}/edit`}
                      className="inline-flex items-center gap-1 rounded border border-saffron/45 bg-cream px-3 py-1.5 text-xs font-semibold text-brown hover:border-maroon hover:text-maroon"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{language === 'hi' ? 'संपादित' : 'Edit'}</span>
                    </Link>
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
