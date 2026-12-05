import { Injectable, computed, effect, signal } from '@angular/core';
import enDict from './i18n/en.json';
import esDict from './i18n/es.json';

export type Locale = 'es' | 'en';
export type TranslationDictionary = typeof esDict;

type NestedKeyOf<T> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? `${K}.${NestedKeyOf<T[K]>}`
    : K;
}[keyof T & string];

export type TranslationKey = NestedKeyOf<TranslationDictionary>;

const STORAGE_KEY = 'steel-locale';

// Compile-time guarantee that `en.json` and `es.json` have identical key structures
const ES_DICTIONARY: TranslationDictionary = esDict;
const EN_DICTIONARY: TranslationDictionary = enDict;

const DICTIONARIES: Readonly<Record<Locale, TranslationDictionary>> = {
  es: ES_DICTIONARY,
  en: EN_DICTIONARY,
};

function isLocale(value: unknown): value is Locale {
  return value === 'es' || value === 'en';
}

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'es';
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLocale(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'es';
}

function resolveKey(dictionary: TranslationDictionary, key: TranslationKey): string {
  const segments = key.split('.');
  let current: unknown = dictionary;
  for (const segment of segments) {
    if (current && typeof current === 'object' && segment in current) {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return key;
    }
  }
  return typeof current === 'string' ? current : key;
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly locale = signal<Locale>(readInitialLocale());
  readonly dict = computed<TranslationDictionary>(() => DICTIONARIES[this.locale()]);

  constructor() {
    effect(() => {
      const activeLocale = this.locale();
      const dictionary = this.dict();

      if (typeof document !== 'undefined') {
        document.documentElement.lang = activeLocale;
        document.title = dictionary.meta.title;
        const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (metaDesc) {
          metaDesc.content = dictionary.meta.description;
        }
      }
    });
  }

  t(key: TranslationKey, params?: Record<string, string | number>): string {
    let text = resolveKey(this.dict(), key);
    if (params) {
      for (const [paramKey, paramValue] of Object.entries(params)) {
        text = text.replaceAll(`{{${paramKey}}}`, String(paramValue));
      }
    }
    return text;
  }

  setLocale(locale: Locale): void {
    if (!isLocale(locale)) {
      return;
    }
    this.locale.set(locale);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, locale);
      } catch {
        // Ignore storage write errors in private/restricted modes
      }
    }
  }

  toggleLocale(): void {
    this.setLocale(this.locale() === 'es' ? 'en' : 'es');
  }
}
