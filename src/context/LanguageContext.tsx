import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { translations, type TranslationDictionary } from '../i18n/translations';
import type { BilingualText, Language } from '../types';

const STORAGE_KEY = 'jigyasa_samadhan_language';

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: TranslationDictionary;
  pickText: (text?: BilingualText | null) => string;
  typographyClass: string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

function getInitialLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'hi' || stored === 'en') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'hi';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next: Language = prev === 'hi' ? 'en' : 'hi';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const pickText = useCallback(
    (text?: BilingualText | null): string => {
      if (!text) return '';
      return text[language] || text.en || text.hi || '';
    },
    [language]
  );

  const typographyClass =
    language === 'hi'
      ? "font-['Noto_Sans_Devanagari'] leading-[1.7]"
      : "font-['Inter'] leading-relaxed";

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage,
      t: translations[language],
      pickText,
      typographyClass,
    }),
    [language, setLanguage, toggleLanguage, pickText, typographyClass]
  );

  return (
    <LanguageContext.Provider value={value}>
      <div
        className={`min-h-screen bg-[#FAF7F0] text-[#49372D] ${typographyClass}`}
      >
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
