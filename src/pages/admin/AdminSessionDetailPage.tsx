import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Video,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { YouTubeThumbnailPreview } from '../../components/YouTubeThumbnailPreview';
import { formatDate, formatTimestamp } from '../../utils/format';
import type { Answer, Session } from '../../types';

export function AdminSessionDetailPage() {
  const { id } = useParams();
  const { language, pickText } = useLanguage();
  const { getSessionById, answers, categories, isLoadingAdmin } = useAdminData();

  const contextSession = id ? getSessionById(id) : undefined;
  const [fetchedDetail, setFetchedDetail] = useState<{
    session: Session;
    answers: Answer[];
  } | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (!id || contextSession) {
      setFetchedDetail(null);
      return;
    }
    let active = true;
    setIsFetching(true);
    api.admin
      .getSessionById(id)
      .then((res) => {
        if (active) setFetchedDetail(res);
      })
      .catch(() => {
        if (active) setFetchedDetail(null);
      })
      .finally(() => {
        if (active) setIsFetching(false);
      });
    return () => {
      active = false;
    };
  }, [id, contextSession]);

  const session =
    contextSession ??
    (fetchedDetail && fetchedDetail.session.id === id
      ? fetchedDetail.session
      : undefined);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const linkedAnswers = useMemo(() => {
    if (!session) return [];
    const fromContext = answers.filter((a) => a.sessionId === session.id);
    const source =
      fromContext.length > 0
        ? fromContext
        : fetchedDetail && fetchedDetail.session.id === session.id
          ? fetchedDetail.answers
          : [];
    return [...source].sort((a, b) => a.startTime - b.startTime);
  }, [answers, session, fetchedDetail]);

  if (!session && (isLoadingAdmin || isFetching)) {
    return (
      <div className="mx-auto flex max-w-4xl justify-center px-4 py-14 sm:px-6">
        <div className="inline-flex items-center gap-2.5 rounded-lg border border-saffron/30 bg-surface px-5 py-3 text-sm font-medium text-brown">
          <Loader2
            className="h-4 w-4 animate-spin text-maroon"
            aria-hidden="true"
          />
          <span>
            {language === 'hi' ? 'सत्र विवरण लोड हो रहा है...' : 'Loading session...'}
          </span>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
          <h2 className="text-xl font-bold text-maroon">
            {language === 'hi' ? 'सत्र उपलब्ध नहीं है' : 'Session Not Found'}
          </h2>
          <Link
            to="/admin/sessions"
            className="mt-5 inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-5 py-2 text-sm font-semibold text-surface hover:bg-maroon/90"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>
              {language === 'hi' ? 'सत्र सूची पर लौटें' : 'Back to Sessions'}
            </span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link
          to="/admin/sessions"
          className="font-semibold text-maroon hover:underline"
        >
          {language === 'hi' ? '← सत्र सूची' : '← Sessions'}
        </Link>
        <span className="font-['Inter'] text-xs font-semibold text-brown/70">
          {session.code}
        </span>
      </div>

      {/* Top Summary Card */}
      <section className="rounded-lg border border-saffron/30 bg-surface p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Embedded YouTube Preview / Thumbnail */}
          <div className="lg:col-span-5">
            <YouTubeThumbnailPreview
              videoId={session.youtubeVideoId}
              title={pickText(session.title)}
            />
          </div>

          {/* Session Metadata & Edit Button */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={session.status} />
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brown/75">
                  <Calendar
                    className="h-3.5 w-3.5 text-saffron"
                    aria-hidden="true"
                  />
                  <span>{formatDate(session.date, language)}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-saffron/40 bg-cream px-2.5 py-0.5 font-['Inter'] text-xs font-medium text-brown">
                  <Video className="h-3 w-3 text-maroon" aria-hidden="true" />
                  <span>{session.youtubeVideoId}</span>
                </span>
              </div>

              <h2 className="mt-3 text-xl font-bold text-maroon sm:text-2xl">
                {pickText(session.title)}
              </h2>
              <p className="mt-1 text-xs font-medium text-brown/70">
                {language === 'hi' ? session.title.en : session.title.hi}
              </p>

              {(session.description || session.notes) && (
                <p className="mt-4 text-sm text-brown/85">
                  {session.description ||
                    (session.notes ? pickText(session.notes) : '')}
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-brown/10 pt-4">
              <Link
                to={`/admin/sessions/${session.id}/edit`}
                className="inline-flex items-center gap-1.5 rounded border border-brown/35 bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon sm:text-sm"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {language === 'hi' ? 'सत्र संपादित करें' : 'Edit Session'}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Linked Questions & Answers Section */}
      <section className="rounded-lg border border-saffron/30 bg-surface">
        <div className="flex flex-col gap-3 border-b border-brown/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <h3 className="text-base font-bold text-maroon sm:text-lg">
            {language === 'hi'
              ? `संबद्ध प्रश्नोत्तर (${linkedAnswers.length})`
              : `Linked Questions & Answers (${linkedAnswers.length})`}
          </h3>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              to={`/admin/qa/bulk?sessionId=${encodeURIComponent(session.id)}`}
              className="inline-flex items-center justify-center gap-1.5 rounded border border-brown/35 bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon sm:text-sm"
            >
              <Layers className="h-4 w-4 text-saffron" aria-hidden="true" />
              <span>
                {language === 'hi' ? 'थोक प्रश्नोत्तर जोड़ें' : 'Bulk Add Q&As'}
              </span>
            </Link>
            <Link
              to={`/admin/qa/new?sessionId=${encodeURIComponent(session.id)}`}
              className="inline-flex items-center justify-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90 sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {language === 'hi'
                  ? 'सत्र में प्रश्नोत्तर जोड़ें'
                  : 'Add Q&A to Session'}
              </span>
            </Link>
          </div>
        </div>

        {linkedAnswers.length === 0 ? (
          <div className="p-8 text-center text-sm text-brown/75">
            {language === 'hi'
              ? 'इस सत्र से अभी कोई प्रश्नोत्तर जुड़ा नहीं है। ऊपर दिए गए बटन से जोड़ें।'
              : 'No Q&As are linked to this session yet. Use the buttons above to add one.'}
          </div>
        ) : (
          <ul className="divide-y divide-brown/10">
            {linkedAnswers.map((ans) => {
              const cat = categoryMap.get(ans.categoryId);
              const titleText =
                pickText(ans.question) ||
                ans.question.en ||
                ans.question.hi;

              return (
                <li
                  key={ans.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-cream/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded border border-saffron/45 bg-cream px-2.5 py-0.5 font-['Inter'] text-xs font-semibold text-maroon">
                        <Clock className="h-3 w-3 text-saffron" aria-hidden="true" />
                        <span>
                          {formatTimestamp(ans.startTime)} –{' '}
                          {formatTimestamp(ans.endTime)}
                        </span>
                      </span>
                      {cat && (
                        <span className="rounded-full border border-brown/15 bg-surface px-2.5 py-0.5 text-xs font-medium text-brown/80">
                          {pickText(cat.name)}
                        </span>
                      )}
                      <StatusBadge status={ans.status} />
                    </div>
                    <p className="text-sm font-semibold text-brown">
                      {titleText}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link
                      to={`/admin/qa/${ans.id}/edit`}
                      className="inline-flex items-center gap-1 rounded border border-maroon/30 bg-surface px-3 py-1.5 text-xs font-semibold text-maroon transition-colors hover:border-maroon hover:bg-maroon hover:text-surface"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{language === 'hi' ? 'संपादित करें' : 'Edit'}</span>
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
