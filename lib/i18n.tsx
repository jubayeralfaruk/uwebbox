'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export type SiteLanguage = 'en' | 'bn';

interface LanguageContextValue {
  lang: SiteLanguage;
  setLang: (next: SiteLanguage) => void;
  toggleLang: () => void;
  t: <T>(en: T, bn: T) => T;
}

export const LANG_COOKIE_NAME = 'uwebbox_lang';
const STORAGE_KEY = 'uwebbox_lang';
const LEGACY_STORAGE_KEY = 'uwebbox-lang';
const COOKIE_MAX_AGE = 31536000; // 1 year
const listeners = new Set<() => void>();

function readCookieValue(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie ? document.cookie.split('; ') : [];
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx) === name) {
      return decodeURIComponent(part.slice(idx + 1));
    }
  }
  return null;
}

function writeCrossSubdomainCookie(name: string, value: string) {
  if (typeof document === 'undefined') return;
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const isProdDomain =
    hostname === 'uwebbox.com' || hostname.endsWith('.uwebbox.com');
  const domainPart = isProdDomain ? '; Domain=.uwebbox.com' : '';
  const securePart =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
      ? '; Secure'
      : '';
  if (isProdDomain) {
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${securePart}`;
  }
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}${domainPart}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${securePart}`;
}

function subscribeLang(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getLangSnapshot(): SiteLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const cookieVal = readCookieValue(LANG_COOKIE_NAME);
    if (cookieVal === 'bn' || cookieVal === 'en') {
      return cookieVal;
    }
    const saved =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    return saved === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

function getLangServerSnapshot(): SiteLanguage {
  return 'en';
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  toggleLang: () => {},
  t: (en) => en,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(
    subscribeLang,
    getLangSnapshot,
    getLangServerSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: SiteLanguage) => {
    const normalized: SiteLanguage = next === 'bn' ? 'bn' : 'en';
    writeCrossSubdomainCookie(LANG_COOKIE_NAME, normalized);
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
      window.localStorage.setItem(LEGACY_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage access errors
    }
    document.documentElement.lang = normalized;
    for (const listener of listeners) {
      listener();
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'bn' : 'en');
  }, [lang, setLang]);

  const t = useCallback(
    <T,>(en: T, bn: T): T => (lang === 'bn' ? bn : en),
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
