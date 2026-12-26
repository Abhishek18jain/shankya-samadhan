import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileEdit,
  Inbox,
  Loader2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api, type DashboardResponse } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../utils/format';
import type { AnswerStatus, SubmissionStatus } from '../../types';

interface ActivityItem {
  key: string;
  code: string;
  subject: string;
  categoryId?: string;
  status: SubmissionStatus | AnswerStatus;
  dateIso: string;
  to: string;
}

export function AdminDashboardPage() {
  const { language, t, pickText } = useLanguage();
  const {
    submissions,
    answers,
    categories,
    isLoadingAdmin,
    adminError,
    refreshAdminData,
  } = useAdminData();

  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(
    null
  );

  useEffect(() => {
    let active = true;
    api.admin
      .getDashboard()
      .then((res) => {
        if (active) setDashboardData(res);
      })
      .catch(() => {
        // Falls back cleanly to AdminDataContext counts
      });
    return () => {
      active = false;
    };
  }, []);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const totalSubmissions =
    dashboardData?.kpis.totalSubmissions ?? submissions.length;
  const pendingSubmissions =
    dashboardData?.kpis.pendingSubmissions ??
    submissions.filter((s) => s.status === 'pending').length;
  const publishedAnswers =
    dashboardData?.kpis.publishedAnswers ??
    answers.filter((a) => a.status === 'published').length;
  const draftAnswers =
    dashboardData?.kpis.draftAnswers ??
    answers.filter((a) => a.status === 'draft').length;

  const kpiCards = [
    {
      label: t.admin.dashboard.kpiTotalSubmissions,
      sub: t.admin.dashboard.kpiTotalSubmissionsSub,
      value: totalSubmissions,
      icon: Inbox,
      accentClass: 'text-maroon',
    },
    {
      label: t.admin.dashboard.kpiPendingSubmissions,
      sub: t.admin.dashboard.kpiPendingSubmissionsSub,
      value: pendingSubmissions,
      icon: Clock,
      accentClass: 'text-saffron',
    },
    {
      label: t.admin.dashboard.kpiPublishedAnswers,
      sub: t.admin.dashboard.kpiPublishedAnswersSub,
      value: publishedAnswers,
      icon: CheckCircle2,
      accentClass: 'text-verified',
    },
    {
      label: t.admin.dashboard.kpiDraftAnswers,
      sub: t.admin.dashboard.kpiDraftAnswersSub,
      value: draftAnswers,
      icon: FileEdit,
      accentClass: 'text-brown',
    },
  ];

  // Combine recent submissions and recent editorial answers sorted by date descending
  const recentActivity = useMemo<ActivityItem[]>(() => {
    const recentSubs = dashboardData?.recentSubmissions ?? submissions.slice(0, 5);
    const recentAns = dashboardData?.recentAnswers ?? answers.slice(0, 5);

    const subItems: ActivityItem[] = recentSubs.map((s) => ({
      key: `sub-${s.id}`,
      code: s.referenceCode,
      subject: s.question,
      categoryId: s.category ?? s.categoryId,
      status: s.status,
      dateIso: s.submittedAt,
      to: `/admin/submissions/${s.id}`,
    }));

    const answerItems: ActivityItem[] = recentAns.map((a) => ({
      key: `ans-${a.id}`,
      code: `QA-${a.id.slice(-6).toUpperCase()}`,
      subject: pickText(a.question),
      categoryId: a.categoryId,
      status: a.status,
      dateIso: a.updatedAt,
      to: a.status === 'draft' ? `/admin/qa/${a.id}/edit` : `/samadhan/${a.id}`,
    }));

    return [...subItems, ...answerItems]
      .sort((a, b) => (a.dateIso < b.dateIso ? 1 : -1))
      .slice(0, 8);
  }, [dashboardData, submissions, answers, pickText]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {adminError && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-lg border border-maroon/40 bg-surface p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold text-maroon">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{adminError}</span>
          </div>
          <button
            type="button"
            onClick={() => void refreshAdminData()}
            className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-3.5 py-1.5 text-xs font-semibold text-surface hover:bg-maroon/90"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'hi' ? 'पुनः प्रयास' : 'Retry'}</span>
          </button>
        </div>
      )}

      {isLoadingAdmin && (
        <div className="flex items-center gap-2 text-xs font-medium text-brown/75">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-maroon" aria-hidden="true" />
          <span>
            {language === 'hi'
              ? 'संपादकीय डेटा लोड हो रहा है...'
              : 'Loading editorial metrics...'}
          </span>
        </div>
      )}

      {/* 4 KPI Stat Cards: 4-col desktop, 2x2 mobile */}
      <section aria-label="Overview metrics">
        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-lg border border-saffron/30 bg-surface p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-brown/80 sm:text-sm">
                    {card.label}
                  </p>
                  <Icon
                    className={`h-4 w-4 shrink-0 sm:h-5 sm:w-5 ${card.accentClass}`}
                    aria-hidden="true"
                  />
                </div>
                <p
                  className={`mt-3 font-['Inter'] text-3xl font-bold tracking-tight sm:text-4xl ${card.accentClass}`}
                >
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs text-brown/65">{card.sub}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions Row */}
      <section
        aria-labelledby="quick-actions-heading"
        className="flex flex-col gap-3 rounded-lg border border-saffron/25 bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4"
      >
        <h2
          id="quick-actions-heading"
          className="text-sm font-bold text-brown"
        >
          {t.admin.dashboard.quickActionsHeading}
        </h2>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            to="/admin/sessions/new"
            className="inline-flex items-center justify-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.dashboard.newSessionCta.replace(/^\+\s*/, '')}</span>
          </Link>
          <Link
            to="/admin/submissions"
            className="inline-flex items-center justify-center gap-1.5 rounded border border-brown/35 bg-surface px-4 py-2 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
          >
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            <span>{t.admin.dashboard.reviewSubmissionsCta}</span>
          </Link>
        </div>
      </section>

      {/* Recent Activity */}
      <section
        aria-labelledby="recent-activity-heading"
        className="rounded-lg border border-saffron/30 bg-surface"
      >
        <div className="border-b border-brown/10 px-5 py-4 sm:px-6">
          <h2
            id="recent-activity-heading"
            className="text-base font-bold text-maroon sm:text-lg"
          >
            {t.admin.dashboard.recentActivityHeading}
          </h2>
          <p className="mt-0.5 text-xs text-brown/70">
            {t.admin.dashboard.recentActivitySubtitle}
          </p>
        </div>

        {recentActivity.length === 0 ? (
          <div className="p-8 text-center text-sm text-brown/75">
            {language === 'hi'
              ? 'अभी कोई हालिया संपादकीय गतिविधि दर्ज नहीं है। नया सत्र बनाएँ या सार्वजनिक जिज्ञासाओं की प्रतीक्षा करें।'
              : 'No recent editorial activity yet. Create a new session or review incoming submissions.'}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-brown/10 bg-cream/60 text-xs font-semibold uppercase tracking-wider text-brown/75">
                <th className="px-6 py-3">{t.admin.dashboard.colId}</th>
                <th className="px-4 py-3">{t.admin.dashboard.colQuestion}</th>
                <th className="px-4 py-3">{t.admin.dashboard.colCategory}</th>
                <th className="px-4 py-3">{t.admin.dashboard.colStatus}</th>
                <th className="px-4 py-3">{t.admin.dashboard.colDate}</th>
                <th className="px-6 py-3 text-right">
                  {t.admin.dashboard.colAction}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brown/10">
              {recentActivity.map((item) => {
                const cat = item.categoryId
                  ? categoryMap.get(item.categoryId)
                  : undefined;
                return (
                  <tr
                    key={item.key}
                    className="transition-colors hover:bg-cream/40"
                  >
                    <td className="whitespace-nowrap px-6 py-3.5 font-['Inter'] text-xs font-semibold text-maroon">
                      {item.code}
                    </td>
                    <td className="max-w-md px-4 py-3.5">
                      <p className="line-clamp-1 font-medium text-brown">
                        {item.subject}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-brown/80">
                      {cat ? pickText(cat.name) : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-brown/75">
                      {formatDate(item.dateIso, language)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right">
                      <Link
                        to={item.to}
                        className="text-xs font-semibold text-maroon hover:underline"
                      >
                        {t.admin.dashboard.viewAction}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Activity Cards */}
        <div className="divide-y divide-brown/10 md:hidden">
          {recentActivity.map((item) => {
            const cat = item.categoryId
              ? categoryMap.get(item.categoryId)
              : undefined;
            return (
              <div key={item.key} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-['Inter'] text-xs font-semibold text-maroon">
                    {item.code}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="line-clamp-2 text-sm font-medium text-brown">
                  {item.subject}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brown/70">
                  <span>
                    {cat ? `${pickText(cat.name)} • ` : ''}
                    {formatDate(item.dateIso, language)}
                  </span>
                  <Link
                    to={item.to}
                    className="font-semibold text-maroon hover:underline"
                  >
                    {t.admin.dashboard.viewAction}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
          </>
        )}
      </section>
    </div>
  );
}
