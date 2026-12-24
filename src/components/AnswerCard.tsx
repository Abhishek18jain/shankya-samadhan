import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { Answer, Category } from '../types';
import { formatDate, formatTimestamp } from '../utils/format';

interface AnswerCardProps {
  answer: Answer;
  category?: Category;
}

/**
 * Displays ONLY:
 * - Category pill + Verified badge
 * - Bold Deep Maroon Question title (generous Devanagari line-height 1.65)
 * - Max 2-line preview (line-clamp-2)
 * - Bottom row: Date, Video Timestamp badge (e.g., 14:22), and "Read Answer → / उत्तर पढ़ें →"
 */
export function AnswerCard({ answer, category }: AnswerCardProps) {
  const { language, t, pickText } = useLanguage();

  const questionText = pickText(answer.question);
  const answerPreview = pickText(answer.answer);
  const categoryName = category ? pickText(category.name) : '';
  const displayDate = formatDate(answer.verifiedAt ?? answer.createdAt, language);
  const timestamp = formatTimestamp(answer.startTime);

  return (
    <article className="flex h-full flex-col rounded-lg border border-saffron/25 bg-surface p-5 transition-colors hover:border-maroon/45 sm:p-6">
      {/* Top row: Category pill + Verified badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {categoryName ? (
          <span className="inline-block max-w-full truncate rounded-full border border-saffron/35 bg-cream px-2.5 py-0.5 text-xs font-medium text-brown">
            {categoryName}
          </span>
        ) : (
          <span />
        )}

        {answer.isVerified && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-verified/30 bg-verified/5 px-2.5 py-0.5 text-xs font-semibold text-verified">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.common.verifiedBadge}</span>
          </span>
        )}
      </div>

      {/* Bold Deep Maroon Question Title */}
      <h3
        className={`mt-4 text-lg font-bold text-maroon ${
          language === 'hi' ? 'leading-[1.65]' : 'leading-snug'
        }`}
      >
        <Link
          to={`/samadhan/${answer.id}`}
          className="transition-colors hover:underline focus-visible:outline-maroon"
        >
          {questionText}
        </Link>
      </h3>

      {/* Max 2-line preview */}
      <p className="mt-2.5 line-clamp-2 text-sm text-brown/80">
        {answerPreview}
      </p>

      {/* Bottom metadata row */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-brown/10 pt-4 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-brown/70">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
            <span>{displayDate}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-saffron/35 bg-cream px-2 py-0.5 font-['Inter'] font-medium text-brown">
            <Play className="h-3 w-3 text-maroon" aria-hidden="true" />
            <span>{timestamp}</span>
          </span>
        </div>

        <Link
          to={`/samadhan/${answer.id}`}
          className="shrink-0 font-semibold text-maroon transition-colors hover:underline"
        >
          {t.common.readAnswer}
        </Link>
      </div>
    </article>
  );
}
