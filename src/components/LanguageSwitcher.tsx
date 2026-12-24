import { useLanguage } from '../context/LanguageContext';

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.language.label}
      className="inline-flex shrink-0 items-center rounded-full border border-saffron/45 bg-cream p-0.5"
    >
      <button
        type="button"
        onClick={() => setLanguage('hi')}
        aria-pressed={language === 'hi'}
        aria-label={t.language.switchToHindi}
        className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors font-['Noto_Sans_Devanagari'] sm:px-3 ${
          language === 'hi'
            ? 'bg-maroon text-surface'
            : 'text-brown hover:text-maroon'
        }`}
      >
        {t.language.hindi}
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        aria-label={t.language.switchToEnglish}
        className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors font-['Inter'] sm:px-3 ${
          language === 'en'
            ? 'bg-maroon text-surface'
            : 'text-brown hover:text-maroon'
        }`}
      >
        {t.language.english}
      </button>
    </div>
  );
}
