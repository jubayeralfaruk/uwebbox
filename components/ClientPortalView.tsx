'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LayoutGrid,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { SiteSettings } from '@/lib/site-settings';
import {
  getClientSession,
  setClientSession,
  type SessionUser,
} from '@/lib/client-session';
import BrandLogo from './BrandLogo';

interface ClientPortalViewProps {
  settings: SiteSettings;
}

type PortalTab = 'workspace' | 'account' | 'security';

function readPortalQueryDefaults() {
  if (typeof window === 'undefined') {
    return { mode: 'login' as const, name: '', email: '' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    mode: params.get('mode') === 'register' ? ('register' as const) : ('login' as const),
    name: params.get('name') ?? '',
    email: params.get('email') ?? '',
  };
}

export default function ClientPortalView({ settings }: ClientPortalViewProps) {
  const initialSession = getClientSession();
  const [mode, setMode] = useState<'login' | 'register'>(
    () => readPortalQueryDefaults().mode
  );
  const [portalTab, setPortalTab] = useState<PortalTab>('workspace');
  const [name, setName] = useState(() => readPortalQueryDefaults().name);
  const [email, setEmail] = useState(() => readPortalQueryDefaults().email);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(
    initialSession?.user ?? null
  );
  const [, setToken] = useState<string | null>(initialSession?.token ?? null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (mode === 'login' && password.length < 1) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }

      // Keep JWT strictly in JS/React memory (never persisted to localStorage)
      setToken(data.token);
      setUser(data.user);
      setClientSession({ token: data.token, user: data.user });
      setPassword('');
    } catch {
      setError('Network error while connecting to the portal.');
    } finally {
      setLoading(false);
    }
  }

  function handleSignOut() {
    setToken(null);
    setUser(null);
    setClientSession(null);
    setPortalTab('workspace');
  }

  return (
    <div className="max-w-[1100px] mx-auto px-6 py-16 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Brand Context */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <BrandLogo variant="auto" size="md" />
            <p className="text-xs font-medium text-[#94a3b8] light:text-slate-500">
              Client Workspace · {settings.supportEmail}
            </p>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.1] [text-wrap:balance]">
            Your UWebBox client workspace and product hub.
          </h1>

          <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            Sign in with your client credentials or register a client profile to
            access interactive UWebBox tools, track future project deliverables,
            and manage workspace preferences.
          </p>

          <div className="space-y-3 pt-5 border-t border-slate-400/15 light:border-slate-200 text-sm text-[#cbd5e1] light:text-slate-700">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
              <span>
                Server-side bcrypt password hashing and memory-only JWT sessions
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
              <span>
                Strictly isolated client access separate from internal
                administration
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <KeyRound className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
              <span>
                Prepared for future product entitlements and account dashboards
              </span>
            </div>
          </div>
        </div>

        {/* Right Auth / Signed-in Workspace Card */}
        <div className="lg:col-span-7">
          {!user ? (
            <div className="uwb-surface rounded-[20px] light:rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-400/15 light:border-slate-100 pb-5">
                <div
                  role="tablist"
                  aria-label="Client authentication mode"
                  className="flex items-center gap-1 p-1 uwb-surface-inset light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg w-fit"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => {
                      setMode('login');
                      setError(null);
                    }}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'login'
                        ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#0C335A] light:border-transparent light:shadow-sm'
                        : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#07192D]'
                    }`}
                  >
                    Client Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'register'
                        ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#0C335A] light:border-transparent light:shadow-sm'
                        : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#07192D]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <span className="text-xs text-[#94a3b8] light:text-slate-500">
                  Email & Password Auth
                </span>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="client-email"
                    className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="client-password"
                    className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="client-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'register'
                        ? 'Minimum 8 characters'
                        : 'Enter your password'
                    }
                    className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-[#f87171] light:text-red-700 font-medium">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 light:h-11 rounded-xl light:rounded-lg uwb-btn-primary text-sm cursor-pointer disabled:opacity-60"
                >
                  {loading
                    ? 'Verifying...'
                    : mode === 'register'
                      ? 'Create Client Account'
                      : 'Sign In to Client Portal'}
                </button>
              </form>

              <p className="text-xs text-[#94a3b8] light:text-slate-500 pt-2 border-t border-slate-400/15 light:border-slate-100 leading-relaxed">
                By using this portal, you agree to the draft{' '}
                <Link
                  href="/terms"
                  className="text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#124476] underline underline-offset-4 transition-colors"
                >
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link
                  href="/privacy"
                  className="text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#124476] underline underline-offset-4 transition-colors"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="uwb-surface rounded-[20px] light:rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-400/15 light:border-slate-200">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#34d399] light:text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Active Session ({user.role})</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                    Welcome, {user.name}
                  </h2>
                  <p className="text-sm text-[#94a3b8] light:text-slate-600">{user.email}</p>
                </div>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl light:rounded-lg uwb-btn-secondary text-xs font-medium cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>

              {/* Account Workspace Tabs */}
              <div
                role="tablist"
                aria-label="Client workspace views"
                className="flex items-center gap-1 p-1 uwb-surface-inset light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg w-fit"
              >
                {(
                  [
                    { id: 'workspace', label: 'Workspaces' },
                    { id: 'account', label: 'Account Details' },
                    { id: 'security', label: 'Session & Roadmap' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={portalTab === tab.id}
                    onClick={() => setPortalTab(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      portalTab === tab.id
                        ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#0C335A] light:border-transparent light:shadow-sm'
                        : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#07192D]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {portalTab === 'workspace' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    <LayoutGrid className="w-4 h-4" />
                    <span>Available Interactive Workspaces</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        title: 'AI & Business Automation',
                        href: '/services/ai-automation',
                      },
                      {
                        title: 'Commerce Intelligence (Demo)',
                        href: '/services/commerce-intelligence',
                      },
                      {
                        title: 'Clinical Digital Eye Chart',
                        href: '/products/eye-chart',
                      },
                      {
                        title: 'Open Source 3D Studio',
                        href: '/products/3d-studio',
                      },
                      {
                        title: 'AI Lab (Architecture Preview)',
                        href: '/ai-lab',
                      },
                      {
                        title: 'Submit Engineering Brief',
                        href: '/contact',
                      },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center justify-between p-4 rounded-xl uwb-surface-inset hover:border-[#38bdf8]/50 text-sm font-medium text-[#f8fafc] hover:text-[#38bdf8] light:text-[#07192D] light:hover:border-[#0C335A]/40 light:hover:text-[#0C335A] transition-colors"
                      >
                        <span>{item.title}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {portalTab === 'account' && (
                <dl className="divide-y divide-slate-400/15 border-t border-b border-slate-400/15 light:divide-slate-200 light:border-slate-200 text-sm">
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#94a3b8] light:text-slate-500">Account Holder</dt>
                    <dd className="font-medium text-[#f8fafc] light:text-[#07192D]">{user.name}</dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#94a3b8] light:text-slate-500">Email</dt>
                    <dd className="font-medium text-[#f8fafc] light:text-[#07192D]">{user.email}</dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#94a3b8] light:text-slate-500">Access Role</dt>
                    <dd className="font-mono text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                      {user.role}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#94a3b8] light:text-slate-500">Subscription Plan</dt>
                    <dd className="text-[#94a3b8] light:text-slate-600">
                      Not active yet (future billing phase)
                    </dd>
                  </div>
                </dl>
              )}

              {portalTab === 'security' && (
                <div className="space-y-3 text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  <p>
                    Your authentication token is held exclusively in page memory
                    and clears automatically when you sign out or reload the
                    browser tab.
                  </p>
                  <p>
                    Future phases will expand this portal with saved project
                    briefs, product license management, and optional Firebase
                    Email/Password authentication.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
