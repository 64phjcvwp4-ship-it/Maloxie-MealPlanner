import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type AppTranslations,
  type LanguageOption,
  type SupportedLocale,
} from './translations';

const LOCALE_STORAGE_KEY = 'maloxie_locale_v1';

function detectInitialLocale(): SupportedLocale {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved && saved in TRANSLATIONS) {
      return saved as SupportedLocale;
    }
    const navLang = (window.navigator.language || 'en').slice(0, 2).toLowerCase();
    if (navLang in TRANSLATIONS) {
      return navLang as SupportedLocale;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

interface LanguageContextValue {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  t: AppTranslations;
  languageOption: LanguageOption;
  intlLocale: string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'en',
  setLocale: () => {},
  t: TRANSLATIONS.en,
  languageOption: LANGUAGE_OPTIONS[0],
  intlLocale: 'en-US',
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => detectInitialLocale());

  const setLocale = useCallback((next: SupportedLocale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const value = useMemo<LanguageContextValue>(() => {
    const option =
      LANGUAGE_OPTIONS.find((item) => item.code === locale) || LANGUAGE_OPTIONS[0];
    return {
      locale,
      setLocale,
      t: TRANSLATIONS[locale] || TRANSLATIONS.en,
      languageOption: option,
      intlLocale: option.intlLocale,
    };
  }, [locale, setLocale]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useTranslation(): LanguageContextValue {
  return useContext(LanguageContext);
}
