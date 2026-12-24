import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface PlaceholderLinkItem {
  label: string;
  to: string;
}

interface PagePlaceholderProps {
  title: string;
  description: string;
  badge?: string;
  badgeVariant?: 'default' | 'verified';
  meta?: Array<{ label: string; value: string }>;
  links?: PlaceholderLinkItem[];
}

export function PagePlaceholder({
  title,
  description,
  badge,
  badgeVariant = 'default',
  meta = [],
  links = [],
}: PagePlaceholderProps) {
  const { t } = useLanguage();
  const location = useLocation();

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-saffron/30 bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brown/10 pb-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-saffron font-['Inter']">
              {t.common.routeLabel}:{' '}
              <span className="text-brown/80">{location.pathname}</span>
            </p>
            <h1 className="mt-1.5 text-2xl font-bold text-maroon sm:text-3xl">
              {title}
            </h1>
          </div>

          {badge && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                badgeVariant === 'verified'
                  ? 'border-verified/30 bg-verified/5 text-verified'
                  : 'border-saffron/40 bg-cream text-brown'
              }`}
            >
              {badgeVariant === 'verified' ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <FileText className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              )}
              {badge}
            </span>
          )}
        </div>

        <p className="mt-5 text-base text-brown/90">{description}</p>

        <div className="mt-6 rounded border border-saffron/25 bg-cream px-4 py-3 text-sm text-brown/80">
          {t.common.placeholderNotice}
        </div>

        {meta.length > 0 && (
          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {meta.map((item) => (
              <div
                key={item.label}
                className="rounded border border-brown/10 bg-cream/60 p-4"
              >
                <dt className="text-xs font-medium text-brown/70">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-brown">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {links.length > 0 && (
          <div className="mt-8 border-t border-brown/10 pt-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-brown/65">
              {t.common.quickLinks}
            </h2>
            <div className="mt-3 flex flex-wrap gap-3">
              {links.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="inline-flex items-center gap-1.5 rounded border border-maroon/25 bg-surface px-3.5 py-2 text-sm font-medium text-maroon transition-colors hover:border-maroon hover:bg-maroon hover:text-surface"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
