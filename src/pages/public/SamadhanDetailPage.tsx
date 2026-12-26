import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Loader2,
  Play,
  Video,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAdminData } from '../../context/AdminDataContext';
import { api } from '../../services/api';
import {
  formatDate,
  formatTimestamp,
  isValidYouTubeVideoId,
  parseYouTubeVideoId,
} from '../../utils/format';
import { AnswerCard } from '../../components/AnswerCard';
import { FormattedText } from '../../components/FormattedText';
import { YouTubePlayer } from '../../components/YouTubePlayer';
import type { Answer, Category, Session } from '../../types';

export function SamadhanDetailPage() {
  const { id } = useParams();
  const { language, t, pickText } = useLanguage();
  const { answers, categories, sessions, isLoadingPublic } = useAdminData();

  const [playbackKey, setPlaybackKey] = useState(0);
  const [autoplayRequested, setAutoplayRequested] = useState(false);
  const [fetchedDetail, setFetchedDetail] = useState<{
    answer: Answer;
    session: Session | null;
    category: Category | null;
    related: Answer[];
  } | null>(null);
  const [isFetchingDetail, setIsFetchingDetail] = useState(false);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const contextAnswer = answers.find(
    (a) => a.id === id && a.status === 'published'
  );
  const contextSession = contextAnswer
    ? sessions.find((s) => s.id === contextAnswer.sessionId)
    : undefined;

  // Reset video playback state whenever navigating to a different answer
  useEffect(() => {
    setPlaybackKey(0);
    setAutoplayRequested(false);
  }, [id]);

  // Always fetch detail when either the answer OR its linked session is missing from context
  useEffect(() => {
    if (!id) {
      setFetchedDetail(null);
      return;
    }
    if (contextAnswer && contextSession) {
      setFetchedDetail(null);
      return;
    }
    let active = true;
    setIsFetchingDetail(true);
    api.public
      .getAnswerById(id)
      .then((res) => {
        if (active) setFetchedDetail(res);
      })
      .catch(() => {
        if (active) setFetchedDetail(null);
      })
      .finally(() => {
        if (active) setIsFetchingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [id, contextAnswer, contextSession]);

  const activeFetchedDetail =
    fetchedDetail && fetchedDetail.answer.id === id ? fetchedDetail : null;
  const answer = activeFetchedDetail?.answer ?? contextAnswer;
  const category = answer
    ? categoryMap.get(answer.categoryId) ??
      activeFetchedDetail?.category ??
      undefined
    : undefined;
  const session = answer
    ? activeFetchedDetail?.session ??
      sessions.find((s) => s.id === answer.sessionId) ??
      undefined
    : undefined;

  // Related Questions: up to 3 published answers, prioritizing same category
  const relatedAnswers = useMemo(() => {
    if (!answer) return [];
    if (activeFetchedDetail?.related && activeFetchedDetail.related.length > 0) {
      return activeFetchedDetail.related;
    }
    const others = answers.filter(
      (a) => a.status === 'published' && a.id !== answer.id
    );
    const sameCategory = others.filter(
      (a) => a.categoryId === answer.categoryId
    );
    const differentCategory = others.filter(
      (a) => a.categoryId !== answer.categoryId
    );
    return [...sameCategory, ...differentCategory].slice(0, 3);
  }, [answer, answers, activeFetchedDetail]);

  if (!answer && (isLoadingPublic || isFetchingDetail)) {
    return (
      <section className="bg-cream py-16">
        <div className="mx-auto flex max-w-[840px] justify-center px-4">
          <div className="inline-flex items-center gap-2.5 rounded-lg border border-saffron/30 bg-surface px-5 py-3 text-sm font-medium text-brown">
            <Loader2 className="h-4 w-4 animate-spin text-maroon" aria-hidden="true" />
            <span>{t.samadhan.loadingLabel}</span>
          </div>
        </div>
      </section>
    );
  }

  if (!answer) {
    return (
      <section className="bg-cream py-14">
        <div className="mx-auto max-w-[840px] px-4 sm:px-6">
          <div className="rounded-lg border border-saffron/30 bg-surface p-8 text-center">
            <h1 className="text-2xl font-bold text-maroon">
              {t.detail.notFoundHeading}
            </h1>
            <p className="mt-2.5 text-sm text-brown/80">
              {t.detail.notFoundText}
            </p>
            <Link
              to="/samadhan"
              className="mt-6 inline-flex items-center gap-2 rounded border border-maroon bg-maroon px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.detail.backToSamadhan}</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const startFormatted = formatTimestamp(answer.startTime);
  const endFormatted = formatTimestamp(answer.endTime);
  const publishedDate = formatDate(
    answer.verifiedAt ?? answer.createdAt,
    language
  );
  const resolvedVideoId = isValidYouTubeVideoId(session?.youtubeVideoId)
    ? session.youtubeVideoId
    : session?.youtubeUrl
      ? parseYouTubeVideoId(session.youtubeUrl)
      : null;
  const directYouTubeUrl = resolvedVideoId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(
        resolvedVideoId
      )}&t=${Math.max(0, Math.floor(answer.startTime))}s`
    : null;

  const handlePlayFromStart = () => {
    setAutoplayRequested(true);
    setPlaybackKey((prev) => prev + 1);
  };

  return (
    <div className="bg-cream py-8 text-brown sm:py-12">
      {/* Editorial Reading Container: max-w-[840px] */}
      <article className="mx-auto max-w-[840px] px-4 sm:px-6">
        {/* Top Breadcrumb: Find Samadhan > Category */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-brown/70 sm:text-sm"
        >
          <Link
            to="/samadhan"
            className="transition-colors hover:text-maroon hover:underline"
          >
            {t.detail.breadcrumbRoot}
          </Link>
          {category && (
            <>
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-saffron"
                aria-hidden="true"
              />
              <span className="text-brown/85">{pickText(category.name)}</span>
            </>
          )}
        </nav>

        {/* Metadata Bar: Category pill, Verified badge, Publication Date, Associated Session */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
          {category && (
            <span className="rounded-full border border-saffron/40 bg-surface px-3 py-1 font-medium text-brown">
              {pickText(category.name)}
            </span>
          )}

          {answer.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-verified/30 bg-verified/5 px-3 py-1 font-semibold text-verified">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.verifiedBadge}</span>
            </span>
          )}

          <span className="inline-flex items-center gap-1.5 text-brown/75">
            <Calendar className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
            <span>
              {t.detail.publishedOn}: {publishedDate}
            </span>
          </span>

          {session && (
            <span className="inline-flex items-center gap-1.5 text-brown/75">
              <Video className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              <span>
                {t.detail.sessionLabel}: {pickText(session.title)}
              </span>
            </span>
          )}
        </div>

        {/* Bold H1 Original Question in Deep Maroon */}
        <h1
          className={`mt-5 text-2xl font-bold text-maroon sm:text-3xl ${
            language === 'hi' ? 'leading-[1.55]' : 'leading-tight'
          }`}
        >
          {pickText(answer.question)}
        </h1>

        {/* YouTube Timestamp Player + Saffron/Maroon Control Bar */}
        <div className="mt-7 overflow-hidden rounded-lg border border-saffron/35 bg-surface">
          {!session && isFetchingDetail ? (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-2.5 bg-cream text-brown">
              <Loader2
                className="h-6 w-6 animate-spin text-maroon"
                aria-hidden="true"
              />
              <p className="text-xs font-medium text-brown/80 sm:text-sm">
                {language === 'hi'
                  ? 'सत्र वीडियो लोड हो रहा है...'
                  : 'Loading session video...'}
              </p>
            </div>
          ) : (
            <YouTubePlayer
              videoId={session?.youtubeVideoId}
              youtubeUrl={session?.youtubeUrl}
              title={pickText(answer.question)}
              startTime={answer.startTime}
              endTime={answer.endTime}
              autoplay={autoplayRequested}
              playbackKey={playbackKey}
            />
          )}

          {/* Saffron/Maroon Control Bar directly beneath player */}
          <div className="flex flex-col items-start justify-between gap-3 border-t border-saffron/35 bg-cream px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-brown">
              <Clock
                className="h-4 w-4 shrink-0 text-saffron"
                aria-hidden="true"
              />
              <span>
                {t.detail.watchClipLabel}{' '}
                <span className="font-['Inter'] font-bold text-maroon">
                  {startFormatted} – {endFormatted}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {resolvedVideoId && (
                <button
                  type="button"
                  onClick={handlePlayFromStart}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90 sm:text-sm"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>
                    {t.detail.playFromButton}{' '}
                    <span className="font-['Inter']">{startFormatted}</span>
                  </span>
                </button>
              )}
              {directYouTubeUrl && (
                <a
                  href={directYouTubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded border border-brown/30 bg-surface px-3.5 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon sm:text-sm"
                >
                  <span>{language === 'hi' ? 'यूट्यूब पर खोलें' : 'Open on YouTube'}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Prominent Video Explanation Callout above Answer Section */}
        {directYouTubeUrl && (
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-lg border border-saffron/40 border-l-4 border-l-maroon bg-surface px-5 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
            <div className="flex items-start gap-3.5 sm:items-center">
              <span
                className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-saffron/25 bg-cream sm:mt-0"
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M23.498 6.186a2.997 2.997 0 0 0-2.11-2.12C19.526 3.5 12 3.5 12 3.5s-7.526 0-9.388.566a2.997 2.997 0 0 0-2.11 2.12C0 8.055 0 12 0 12s0 3.945.502 5.814a2.997 2.997 0 0 0 2.11 2.12C4.474 20.5 12 20.5 12 20.5s7.526 0 9.388-.566a2.997 2.997 0 0 0 2.11-2.12C24 15.945 24 12 24 12s0-3.945-.502-5.814Z"
                    fill="#FF0000"
                  />
                  <path
                    d="M9.6 15.568V8.432L15.818 12 9.6 15.568Z"
                    fill="#FFFFFF"
                  />
                </svg>
              </span>

              <h2
                className={`text-base font-bold text-maroon sm:text-lg ${
                  language === 'hi' ? 'leading-[1.55]' : 'leading-snug'
                }`}
              >
                {language === 'hi'
                  ? 'बेहतर जवाब और पूरी जानकारी के लिए वीडियो देखें।'
                  : 'Watch the video for a better understanding and complete explanation.'}
              </h2>
            </div>

            <a
              href={directYouTubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded border border-maroon bg-maroon px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon/40 focus-visible:ring-offset-2 sm:w-auto"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{language === 'hi' ? 'वीडियो देखें' : 'Watch Video'}</span>
              <ExternalLink
                className="h-3.5 w-3.5 opacity-85"
                aria-hidden="true"
              />
            </a>
          </div>
        )}

        {/* Verified Written Answer Card */}
        <section
          aria-labelledby="written-answer-heading"
          className={`${
            directYouTubeUrl ? 'mt-5' : 'mt-8'
          } rounded-lg border border-saffron/30 bg-surface p-6 sm:p-9`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-brown/10 pb-4">
            <h2
              id="written-answer-heading"
              className="text-lg font-bold text-maroon sm:text-xl"
            >
              {t.detail.writtenAnswerHeading}
            </h2>
            {answer.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full border border-verified/30 bg-verified/5 px-2.5 py-0.5 text-xs font-semibold text-verified">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.common.verifiedBadge}</span>
              </span>
            )}
          </div>

          <FormattedText
            text={pickText(answer.answer)}
            className="mt-5 text-base leading-[1.7] text-brown sm:text-[1.0625rem]"
          />

          <p className="mt-7 border-t border-brown/10 pt-4 text-xs text-brown/65">
            {t.detail.editorialNote}
          </p>
        </section>
      </article>

      {/* Related Questions: 3-card horizontal grid (stacked on mobile) */}
      {relatedAnswers.length > 0 && (
        <section
          aria-labelledby="related-questions-heading"
          className="mx-auto mt-14 max-w-7xl border-t border-saffron/25 px-4 pt-12 sm:px-6 lg:px-8"
        >
          <h2
            id="related-questions-heading"
            className="text-2xl font-bold text-maroon"
          >
            {t.detail.relatedHeading}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {relatedAnswers.map((rel) => (
              <AnswerCard
                key={rel.id}
                answer={rel}
                category={categoryMap.get(rel.categoryId)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
