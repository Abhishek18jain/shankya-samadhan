import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface SuccessLocationState {
  referenceId?: string;
}

export function SubmitSuccessPage() {
  const { language, t } = useLanguage();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const state = (location.state as SuccessLocationState | null) ?? null;
  const referenceId =
    state?.referenceId?.trim() || searchParams.get('ref')?.trim() || null;

  return (
    <section className="bg-cream py-12 sm:py-16">
      <div className="mx-auto max-w-[640px] px-4 sm:px-6">
        <div className="rounded-lg border border-saffron/30 bg-surface p-6 text-center sm:p-10">
          {/* Verified Green Checkmark */}
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-verified/30 bg-verified/5 text-verified">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>

          <h1
            className={`mt-5 text-2xl font-bold text-maroon sm:text-3xl ${
              language === 'hi' ? 'leading-[1.45]' : 'leading-tight'
            }`}
          >
            {t.submitSuccess.heading}
          </h1>

          <p className="mt-2.5 text-sm text-brown/80 sm:text-base">
            {t.submitSuccess.subtitle}
          </p>

          {/* Reference ID Pill (only rendered when a real reference code is present) */}
          {referenceId && (
            <div className="mt-6 inline-flex flex-col items-center gap-1 rounded-lg border border-saffron/45 bg-cream px-6 py-3">
              <span className="text-xs font-medium text-brown/70">
                {t.submitSuccess.referenceLabel}
              </span>
              <span className="font-['Inter'] text-lg font-bold tracking-wide text-maroon">
                {referenceId}
              </span>
            </div>
          )}

          {/* Brief "What Happens Next" Box */}
          <div className="mt-8 rounded-lg border border-saffron/25 bg-cream/70 p-5 text-left">
            <h2 className="text-sm font-bold text-maroon">
              {t.submitSuccess.whatNextHeading}
            </h2>
            <ol className="mt-3 space-y-2.5 text-sm text-brown/85">
              {t.submitSuccess.whatNextPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-['Inter'] text-xs font-bold text-saffron">
                    0{idx + 1}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Two CTAs: Primary Find Samadhan, Secondary Submit Another Question */}
          <div className="mt-8 flex flex-col justify-center gap-3.5 sm:flex-row">
            <Link
              to="/samadhan"
              className="inline-flex items-center justify-center rounded border border-maroon bg-maroon px-6 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-maroon/90"
            >
              {t.submitSuccess.primaryCta}
            </Link>
            <Link
              to="/submit"
              className="inline-flex items-center justify-center rounded border border-brown bg-surface px-6 py-2.5 text-sm font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon"
            >
              {t.submitSuccess.secondaryCta}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
