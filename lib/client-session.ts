'use client';

import { useEffect, useState } from 'react';

export const PORTAL_URL = (
  process.env.NEXT_PUBLIC_SAAS_PORTAL_URL || 'https://app.uwebbox.com'
).replace(/\/+$/, '');

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'client';
}

export interface InMemorySession {
  token: string;
  user: SessionUser;
}

/**
 * Strictly in-memory session store shared across client-side SPA navigation.
 * Never persists JWTs to localStorage or sessionStorage.
 */
let currentSession: InMemorySession | null = null;
const listeners = new Set<() => void>();

export function getClientSession(): InMemorySession | null {
  return currentSession;
}

export function setClientSession(session: InMemorySession | null): void {
  currentSession = session;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeClientSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Checks the cross-subdomain cookie `uwebbox_session=1` set by app.uwebbox.com.
 */
export function hasPortalSessionCookie(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie
    .split(';')
    .some((part) => part.trim() === 'uwebbox_session=1');
}

export function usePortalSession(): boolean {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const sync = () => setLoggedIn(hasPortalSessionCookie());
    sync();
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return loggedIn;
}

export function getCommerceCtaHref(loggedIn: boolean): string {
  return loggedIn
    ? PORTAL_URL
    : `${PORTAL_URL}/register?service=commerce`;
}

export function getWebCtaHref(loggedIn: boolean): string {
  return loggedIn
    ? PORTAL_URL
    : `${PORTAL_URL}/register?service=web`;
}
