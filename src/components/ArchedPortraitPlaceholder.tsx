import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import sudhasagarMaharajImg from '../assets/sudhasagarmaharajji.jpeg';

interface ArchedPortraitPlaceholderProps {
  className?: string;
  /** Set true for above-the-fold hero portrait to load eagerly */
  priority?: boolean;
}

/**
 * Tall, dignified official photograph framed with an Indian architectural arch
 * and a delicate double-line muted Saffron (#C98228) border.
 * Strictly solid surfaces—no gradients or glassmorphism.
 */
export function ArchedPortraitPlaceholder({
  className = '',
  priority = false,
}: ArchedPortraitPlaceholderProps) {
  const { language, t } = useLanguage();
  const [imageError, setImageError] = useState(false);

  const altText =
    language === 'hi'
      ? 'पूज्य मुनि श्री 108 सुधासागर जी महाराज'
      : 'Pujya Muni Shri 108 Sudhasagar Ji Maharaj';

  return (
    <div
      className={`mx-auto w-full max-w-[340px] sm:max-w-[360px] ${className}`}
    >
      {/* Outer muted saffron frame */}
      <div className="rounded-t-full rounded-b-lg border border-saffron/65 bg-surface p-2">
        {/* Inner delicate double-line muted saffron frame */}
        {!imageError ? (
          <div className="overflow-hidden rounded-t-full rounded-b border border-saffron/45 bg-cream">
            <img
              src={sudhasagarMaharajImg}
              alt={altText}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setImageError(true)}
              className="block aspect-[4/5] w-full object-cover object-center"
            />
          </div>
        ) : (
          <div className="flex aspect-[4/5] w-full flex-col items-center justify-between rounded-t-full rounded-b border border-saffron/45 bg-cream px-6 py-10 text-center">
            {/* Subtle top ornamental dot */}
            <span
              aria-hidden="true"
              className="mt-4 h-2 w-2 rounded-full border border-saffron/80 bg-surface"
            />

            {/* Fallback monogram if image fails to load */}
            <div className="flex flex-col items-center">
              <div
                aria-hidden="true"
                className="flex h-24 w-24 items-center justify-center rounded-full border border-saffron/55 bg-surface"
              >
                <span className="font-['Noto_Sans_Devanagari'] text-3xl font-semibold text-maroon/85">
                  जि
                </span>
              </div>
              <p className="mt-5 text-sm font-semibold text-maroon">
                {t.common.portraitPlaceholderTitle}
              </p>
              <p className="mt-1 text-xs text-brown/70">
                {t.common.portraitPlaceholderSubtitle}
              </p>
            </div>

            {/* Subtle bottom horizontal rule */}
            <div aria-hidden="true" className="h-px w-16 bg-saffron/45" />
          </div>
        )}
      </div>
    </div>
  );
}
