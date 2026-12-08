'use client';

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
