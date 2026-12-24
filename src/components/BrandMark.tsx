import { useLanguage } from '../context/LanguageContext';

interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  const { language, t } = useLanguage();

  const primaryFont =
    language === 'hi'
      ? "font-['Noto_Sans_Devanagari']"
      : "font-['Inter']";
  const secondaryFont =
    language === 'hi'
      ? "font-['Inter']"
      : "font-['Noto_Sans_Devanagari']";

  return (
    <div className="inline-flex min-w-0 items-center gap-2 select-none sm:gap-3">
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded border border-saffron/60 bg-maroon font-semibold text-cream font-['Noto_Sans_Devanagari'] ${
          compact
            ? 'h-8 w-8 text-xs sm:h-9 sm:w-9 sm:text-sm'
            : 'h-8 w-8 text-xs sm:h-10 sm:w-10 sm:text-base'
        }`}
      >
        जि
      </span>
      <div className="flex min-w-0 flex-col leading-tight">
        <span
          className={`truncate font-bold tracking-tight text-maroon ${primaryFont} ${
            compact ? 'text-sm sm:text-base' : 'text-sm sm:text-lg'
          }`}
        >
          {t.brand.name}
        </span>
        <span
          className={`truncate text-[11px] font-medium text-brown/75 sm:text-xs ${secondaryFont}`}
        >
          {t.brand.secondaryName}
        </span>
      </div>
    </div>
  );
}
