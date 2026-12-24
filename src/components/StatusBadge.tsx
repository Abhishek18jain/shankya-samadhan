import { useLanguage } from '../context/LanguageContext';
import type { AnswerStatus, SubmissionStatus } from '../types';

type BadgeStatus = SubmissionStatus | AnswerStatus;

interface StatusBadgeProps {
  status: BadgeStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useLanguage();

  const label = t.admin.statuses[status] ?? status;

  const styleMap: Record<BadgeStatus, string> = {
    pending: 'border-saffron/45 bg-saffron/10 text-brown',
    reviewed: 'border-verified/35 bg-verified/10 text-verified',
    shortlisted: 'border-maroon/35 bg-maroon/10 text-maroon',
    answered: 'border-verified/35 bg-verified/10 text-verified',
    archived: 'border-brown/20 bg-brown/5 text-brown/70',
    published: 'border-verified/35 bg-verified/10 text-verified',
    draft: 'border-saffron/45 bg-cream text-brown/85',
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styleMap[status]}`}
    >
      {label}
    </span>
  );
}
