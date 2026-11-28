import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { en, type Messages } from './en';
import { it } from './it';
import { fr } from './fr';
import { es } from './es';
import { de } from './de';
import { pt } from './pt';
import { nl } from './nl';

export const locales = {
  en: { label: 'English', short: 'EN', messages: en },
  it: { label: 'Italiano', short: 'IT', messages: it },
  fr: { label: 'Français', short: 'FR', messages: fr },
  es: { label: 'Español', short: 'ES', messages: es },
  de: { label: 'Deutsch', short: 'DE', messages: de },
  pt: { label: 'Português', short: 'PT', messages: pt },
  nl: { label: 'Nederlands', short: 'NL', messages: nl },
} as const;

export type Locale = keyof typeof locales;

const STORAGE_KEY = 'curricula.locale';
const LEGACY_KEY = 'careerpath.locale';
const DEFAULT_LOCALE: Locale = 'en';

/** Replaces {placeholders} in a message. */
export function fmt(message: string, params: Record<string, string | number> = {}) {
  return message.replace(/\{(\w+)\}/g, (match, key) => (key in params ? String(params[key]) : match));
}

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  m: Messages;
}

const I18nContext = createContext<I18nValue | null>(null);

function initialLocale(): Locale {
  try {
    // One-time move from the old key: copy first, then remove.
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy !== null) {
      if (localStorage.getItem(STORAGE_KEY) === null) localStorage.setItem(STORAGE_KEY, legacy);
      localStorage.removeItem(LEGACY_KEY);
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved in locales) return saved as Locale;
  } catch {
    // Storage unavailable: fall through to the browser's languages.
  }
  return browserLocale() ?? DEFAULT_LOCALE;
}

/** First visit: the first of the browser's preferred languages that the site speaks ("it-IT" → it). */
function browserLocale(): Locale | null {
  if (typeof navigator === 'undefined') return null;
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferred) {
    const base = tag?.toLowerCase().split('-')[0];
    if (base && base in locales) return base as Locale;
  }
  return null;
}

/** An example phone number in the visitor's own format, used as a placeholder. */
export const phoneExample: Record<Locale, string> = {
  en: '+44 7700 900123',
  it: '+39 345 123 4567',
  fr: '+33 6 12 34 56 78',
  es: '+34 612 34 56 78',
  de: '+49 151 23456789',
  pt: '+351 912 345 678',
  nl: '+31 6 12345678',
};

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Not critical.
    }
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, m: locales[locale].messages }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
