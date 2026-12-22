'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export type ThemeMode = 'dark' | 'light';
export type ThemePreference = 'light' | 'dark' | 'system';

export const THEME_COOKIE_NAME = 'uwebbox_theme';
export const THEME_STORAGE_KEY = 'uwebbox_theme';
const LEGACY_STORAGE_KEY = 'uwebbox-theme';
const COOKIE_MAX_AGE = 31536000;

interface ThemeContextValue {
  theme: ThemeMode;
  themePreference: ThemePreference;
  mounted: boolean;
  setTheme: (next: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  themePreference: 'light',
  mounted: false,
  setTheme: () => {},
  toggleTheme: () => {},
});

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

function writeThemeCookie(value: ThemePreference) {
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
    document.cookie = `${THEME_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax${securePart}`;
  }
  document.cookie = `${THEME_COOKIE_NAME}=${encodeURIComponent(
    value
  )}${domainPart}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${securePart}`;
}

function resolveThemePreference(pref: ThemePreference): ThemeMode {
  if (pref === 'light' || pref === 'dark') return pref;
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

function applyDomTheme(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', mode === 'dark');
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
}

const emptySubscribe = () => () => {};

export function ThemeProvider({
  children,
  defaultTheme = 'light',
}: {
  children: ReactNode;
  defaultTheme?: ThemePreference;
}) {
  const [themePreference, setThemePreferenceState] =
    useState<ThemePreference>(defaultTheme);
  const [theme, setThemeState] = useState<ThemeMode>(
    defaultTheme === 'dark' ? 'dark' : 'light'
  );
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    let pref: ThemePreference = defaultTheme;
    try {
      const cookieVal = readCookieValue(THEME_COOKIE_NAME);
      if (cookieVal === 'light' || cookieVal === 'dark' || cookieVal === 'system') {
        pref = cookieVal;
      } else {
        const saved =
          window.localStorage.getItem(THEME_STORAGE_KEY) ||
          window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          pref = saved;
        }
      }
    } catch {
      // Ignore storage restrictions
    }

    const resolved = resolveThemePreference(pref);
    applyDomTheme(resolved);
    queueMicrotask(() => {
      setThemePreferenceState(pref);
      setThemeState(resolved);
    });

    if (pref === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = () => {
        const nextResolved = resolveThemePreference('system');
        applyDomTheme(nextResolved);
        setThemeState(nextResolved);
      };
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    return undefined;
  }, [defaultTheme]);

  const setTheme = useCallback((next: ThemePreference) => {
    const resolved = resolveThemePreference(next);
    setThemePreferenceState(next);
    setThemeState(resolved);
    applyDomTheme(resolved);
    writeThemeCookie(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
      window.localStorage.setItem(LEGACY_STORAGE_KEY, resolved);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{ theme, themePreference, mounted, setTheme, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
