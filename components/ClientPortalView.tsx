'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LayoutGrid,
  LogOut,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { SiteSettings } from '@/lib/site-settings';
import {
  getClientSession,
  setClientSession,
  type SessionUser,
} from '@/lib/client-session';
import {
  firebaseRegisterWithPassword,
  firebaseSendPasswordReset,
  firebaseSignInWithGoogle,
  firebaseSignInWithPassword,
  isFirebaseAuthConfigured,
} from '@/lib/firebase-client';
import BrandLogo from './BrandLogo';
import SmartPhoneInput from './SmartPhoneInput';

interface ClientPortalViewProps {
  settings: SiteSettings;
}

type AuthMode = 'login' | 'register' | 'forgot';
type PortalTab = 'workspace' | 'account' | 'security';

function readPortalQueryDefaults() {
  if (typeof window === 'undefined') {
    return { mode: 'login' as const, name: '', email: '' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    mode:
      params.get('mode') === 'register'
        ? ('register' as const)
        : ('login' as const),
    name: params.get('name') ?? '',
    email: params.get('email') ?? '',
  };
}

export default function ClientPortalView({ settings }: ClientPortalViewProps) {
  const initialSession = getClientSession();
  const [mode, setMode] = useState<AuthMode>(() => readPortalQueryDefaults().mode);
  const [portalTab, setPortalTab] = useState<PortalTab>('workspace');

  const [name, setName] = useState(() => readPortalQueryDefaults().name);
  const [email, setEmail] = useState(() => readPortalQueryDefaults().email);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Email verification OTP state during registration
  const [regCodeSent, setRegCodeSent] = useState(false);
  const [regCode, setRegCode] = useState('');

  // Forgot password / SMTP reset state
  const [resetSent, setResetSent] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Mandatory phone completion step after Google Sign-In
  const [needsPhone, setNeedsPhone] = useState(false);
  const [phonePromptInput, setPhonePromptInput] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(
    initialSession?.user ?? null
  );
  const [token, setToken] = useState<string | null>(
    initialSession?.token ?? null
  );

  const firebaseReady = isFirebaseAuthConfigured();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (phone.trim().length < 7) {
        setError('Phone / WhatsApp number is required.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
    }
    if (mode === 'login' && password.length < 1) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        if (!regCodeSent) {
          const sendRes = await fetch('/api/auth/send-verification-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: name.trim(),
              email: email.trim(),
            }),
          });
          const sendData = await sendRes.json();
          if (!sendRes.ok) {
            setError(sendData.error || 'Could not send verification code.');
            return;
          }
          if (sendData.codeRequired) {
            setRegCodeSent(true);
            setInfoMsg(
              sendData.message ||
                `A 6-digit verification code has been sent to ${email.trim()}.`
            );
            return;
          }
        }

        if (regCodeSent && regCode.trim().length < 4) {
          setError('Please enter the 6-digit verification code sent to your email.');
          return;
        }

        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            ...(regCodeSent ? { verificationCode: regCode.trim() } : {}),
          }),
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          setError(regData.error || 'Registration failed.');
          return;
        }

        // Sync account to Firebase Auth in the background when configured
        if (firebaseReady) {
          try {
            await firebaseRegisterWithPassword(name, email, password);
          } catch {
            // MongoDB verified account is already created
          }
        }

        setToken(regData.token);
        setUser(regData.user);
        setClientSession({ token: regData.token, user: regData.user });
        setNeedsPhone(
          !regData.user?.phone || regData.user.phone.trim().length < 7
        );
        setPassword('');
        setRegCode('');
        setRegCodeSent(false);
        return;
      }

      // Login flow: When Firebase Web Auth is configured, authenticate via Firebase first & sync to MongoDB
      if (firebaseReady) {
        const idToken = await firebaseSignInWithPassword(email, password);

        const res = await fetch('/api/auth/firebase', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Authentication failed.');
          return;
        }
        setToken(data.token);
        setUser(data.user);
        setClientSession({ token: data.token, user: data.user });
        setNeedsPhone(Boolean(data.needsPhone));
        setPassword('');
        return;
      }

      // Standard MongoDB + bcrypt login when Firebase keys are not configured
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }

      setToken(data.token);
      setUser(data.user);
      setClientSession({ token: data.token, user: data.user });
      setNeedsPhone(!data.user?.phone || data.user.phone.trim().length < 7);
      setPassword('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Network error while connecting to the portal.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleContinue() {
    setError(null);
    setInfoMsg(null);
    if (!firebaseReady) {
      setError(
        'Google Sign-In is waiting for Firebase config in .env. Please add NEXT_PUBLIC_FIREBASE_* keys.'
      );
      return;
    }

    setLoading(true);
    try {
      const googleRes = await firebaseSignInWithGoogle();
      const res = await fetch('/api/auth/firebase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: googleRes.idToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Google Sign-In failed.');
        return;
      }
      setToken(data.token);
      setUser(data.user);
      setClientSession({ token: data.token, user: data.user });
      setNeedsPhone(Boolean(data.needsPhone));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Google Sign-In was cancelled.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCompletePhone(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (phonePromptInput.trim().length < 7) {
      setError('Please enter a valid Phone or WhatsApp number.');
      return;
    }
    if (!token) return;

    setLoading(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ phone: phonePromptInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save phone number.');
        return;
      }
      setUser(data.user);
      setClientSession({ token, user: data.user });
      setNeedsPhone(false);
      setPhonePromptInput('');
    } catch {
      setError('Network error while saving phone number.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    if (!email.includes('@')) {
      setError('Please enter your account email address.');
      return;
    }

    setLoading(true);
    try {
      if (firebaseReady) {
        await firebaseSendPasswordReset(email.trim());
        setResetSent(true);
        setInfoMsg(
          'Password reset link sent to your email via Firebase Authentication.'
        );
        return;
      }

      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to process password reset.');
        return;
      }
      setResetSent(true);
      setInfoMsg(data.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Password reset request failed.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSmtpResetConfirm(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (resetCode.trim().length < 8) {
      setError('Please enter the reset code sent to your email.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          token: resetCode.trim(),
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid or expired reset code.');
        return;
      }
      setResetSent(false);
      setResetCode('');
      setNewPassword('');
      setMode('login');
      setInfoMsg('Password updated! Sign in below with your new password.');
    } catch {
      setError('Network error while resetting password.');
    } finally {
      setLoading(false);
    }
  }

  function handleSignOut() {
    setToken(null);
    setUser(null);
    setNeedsPhone(false);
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
            Your UWebBox client workspace and software hub.
          </h1>

          <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            Sign in with Google or your email and password to access UWebBox software tools, track your 7-day free trial status, and manage your account.
          </p>

          <div className="space-y-3 pt-5 border-t border-slate-400/15 light:border-slate-200 text-sm text-[#cbd5e1] light:text-slate-700">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
              <span>
                Firebase &amp; MongoDB verified client authentication
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
              <span>
                Strictly isolated client access separate from internal admin tools
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <KeyRound className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
              <span>
                Instant password reset &amp; verified Phone / WhatsApp contact sync
              </span>
            </div>
          </div>
        </div>

        {/* Right Auth / Mandatory Phone Completion / Signed-in Workspace */}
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
                      setInfoMsg(null);
                    }}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'login'
                        ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#0C335A] light:border-transparent light:shadow-sm'
                        : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#07192D]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    onClick={() => {
                      setMode('register');
                      setError(null);
                      setInfoMsg(null);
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

                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError(null);
                    setInfoMsg(null);
                    setResetSent(false);
                  }}
                  className="text-xs font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              {mode !== 'forgot' ? (
                <>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleContinue}
                    className="w-full h-11 rounded-xl light:rounded-lg border border-slate-400/25 bg-slate-900/60 hover:bg-slate-800 text-[#f8fafc] light:border-slate-300 light:bg-white light:hover:bg-slate-50 light:text-[#07192D] text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.23 1.16-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.03 21.15 7.21 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.02 14.01c-.25-.73-.39-1.51-.39-2.31s.14-1.58.39-2.31V6.25H1.01C.37 7.53 0 8.97 0 11.7s.37 4.17 1.01 5.45l4.01-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.03 2.85 1.01 6.85l4.01 3.14c.98-2.95 3.73-5.24 6.98-5.24Z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <div className="relative flex items-center justify-center text-xs text-[#94a3b8] light:text-slate-400">
                    <span className="border-t border-slate-400/15 light:border-slate-200 w-full" />
                    <span className="px-3 shrink-0">or with email</span>
                    <span className="border-t border-slate-400/15 light:border-slate-200 w-full" />
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {mode === 'register' && (
                      <>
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

                        <div>
                          <label
                            htmlFor="client-phone"
                            className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
                          >
                            Phone / WhatsApp Number *
                          </label>
                          <SmartPhoneInput
                            id="client-phone"
                            value={phone}
                            onChange={setPhone}
                            required
                          />
                          <p className="mt-1 text-[11px] text-[#94a3b8] light:text-slate-500">
                            Bangladesh (+880) selected by default — enter 01XXXXXXXXX directly or choose your country.
                          </p>
                        </div>
                      </>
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

                    {mode === 'register' && regCodeSent && (
                      <div className="rounded-xl p-4 bg-[#38bdf8]/10 border border-[#38bdf8]/25 light:bg-sky-50 light:border-sky-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor="client-reg-code"
                            className="block text-xs font-semibold text-[#f8fafc] light:text-[#07192D]"
                          >
                            6-Digit Email Verification Code *
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setRegCodeSent(false);
                              setRegCode('');
                              setInfoMsg(null);
                            }}
                            className="text-[11px] text-[#38bdf8] light:text-[#0C335A] underline cursor-pointer"
                          >
                            Change / Resend
                          </button>
                        </div>
                        <input
                          id="client-reg-code"
                          type="text"
                          inputMode="numeric"
                          required
                          maxLength={12}
                          value={regCode}
                          onChange={(e) => setRegCode(e.target.value)}
                          placeholder="Enter 6-digit code from your inbox"
                          className="w-full h-11 px-3.5 rounded-lg uwb-input text-sm font-mono tracking-widest"
                        />
                      </div>
                    )}

                    {infoMsg && (
                      <p className="text-sm text-[#34d399] light:text-emerald-700 font-medium">
                        {infoMsg}
                      </p>
                    )}
                    {error && (
                      <p
                        role="alert"
                        className="text-sm text-[#f87171] light:text-red-700 font-medium"
                      >
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 light:h-11 rounded-xl light:rounded-lg uwb-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {loading
                        ? 'Verifying...'
                        : mode === 'register'
                          ? regCodeSent
                            ? 'Verify Code & Create Account'
                            : 'Send Verification Code & Continue'
                          : 'Sign In to Client Portal'}
                    </button>
                  </form>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-bold text-[#f8fafc] light:text-[#07192D]">
                      Reset Your Password
                    </h2>
                    <p className="text-xs text-[#94a3b8] light:text-slate-600">
                      Enter your email address to receive password reset instructions.
                    </p>
                  </div>

                  {!resetSent ? (
                    <form onSubmit={handleForgotSubmit} noValidate className="space-y-4">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                      />
                      {error && (
                        <p className="text-sm text-[#f87171] light:text-red-700 font-medium">
                          {error}
                        </p>
                      )}
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={loading}
                          className="flex-1 h-11 rounded-xl light:rounded-lg uwb-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {loading ? 'Sending...' : 'Send Reset Email'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode('login')}
                          className="px-4 h-11 rounded-xl light:rounded-lg uwb-btn-secondary text-sm cursor-pointer"
                        >
                          Back
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleSmtpResetConfirm} noValidate className="space-y-3.5">
                      {infoMsg && (
                        <p className="text-xs text-[#34d399] light:text-emerald-700 font-medium">
                          {infoMsg}
                        </p>
                      )}
                      {!firebaseReady && (
                        <>
                          <input
                            type="text"
                            required
                            value={resetCode}
                            onChange={(e) => setResetCode(e.target.value)}
                            placeholder="Reset code from your email"
                            className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm font-mono"
                          />
                          <input
                            type="password"
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password (min 8 chars)"
                            className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                          />
                          {error && (
                            <p className="text-sm text-[#f87171] light:text-red-700 font-medium">
                              {error}
                            </p>
                          )}
                          <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-11 rounded-xl light:rounded-lg uwb-btn-primary text-sm font-semibold cursor-pointer"
                          >
                            {loading ? 'Updating...' : 'Set New Password'}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('login');
                          setResetSent(false);
                        }}
                        className="w-full h-10 rounded-xl light:rounded-lg uwb-btn-secondary text-xs font-semibold cursor-pointer"
                      >
                        Back to Sign In
                      </button>
                    </form>
                  )}
                </div>
              )}

              <p className="text-xs text-[#94a3b8] light:text-slate-500 pt-2 border-t border-slate-400/15 light:border-slate-100 leading-relaxed">
                By using this portal, you agree to our{' '}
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
          ) : needsPhone ? (
            /* Mandatory Phone Number Completion Gate after Google Sign-In */
            <div className="uwb-surface rounded-[20px] light:rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  <Phone className="w-4 h-4" />
                  <span>One Last Step</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  Add your Phone / WhatsApp number
                </h2>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  Welcome, <span className="font-semibold">{user.name}</span> ({user.email}). Please provide your Phone or WhatsApp number to complete your UWebBox profile so we can send trial access and updates.
                </p>
              </div>

              <form onSubmit={handleCompletePhone} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="complete-phone"
                    className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <SmartPhoneInput
                    id="complete-phone"
                    value={phonePromptInput}
                    onChange={setPhonePromptInput}
                    required
                  />
                  <p className="mt-1 text-[11px] text-[#94a3b8] light:text-slate-500">
                    Bangladesh (+880) selected by default — enter 01XXXXXXXXX directly or choose your country.
                  </p>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-[#f87171] light:text-red-700 font-medium">
                    {error}
                  </p>
                )}

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-12 light:h-11 rounded-xl light:rounded-lg uwb-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Saving...' : 'Save & Enter Portal'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-4 h-12 light:h-11 rounded-xl light:rounded-lg uwb-btn-secondary text-sm cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </form>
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
                  <p className="text-sm text-[#94a3b8] light:text-slate-600">
                    {user.email} {user.phone ? `· ${user.phone}` : ''}
                  </p>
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

              <div
                role="tablist"
                aria-label="Client workspace views"
                className="flex items-center gap-1 p-1 uwb-surface-inset light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg w-fit"
              >
                {(
                  [
                    { id: 'workspace', label: 'Workspaces' },
                    { id: 'account', label: 'Account Details' },
                    { id: 'security', label: 'Session & Trial' },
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
                    <span>Available Software &amp; Services</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      {
                        title: 'Website & Software Ecosystem',
                        href: '/software',
                      },
                      {
                        title: 'Meta & WhatsApp Automation',
                        href: '/services/ai-automation',
                      },
                      {
                        title: 'AI Voice Calling',
                        href: '/services/ai-calling',
                      },
                      {
                        title: 'Fraud & Courier API',
                        href: '/services/fraud-tracking',
                      },
                      {
                        title: 'Clinical Digital Eye Chart',
                        href: '/eye-chart',
                      },
                      {
                        title: '3D Animation Studio',
                        href: '/software/3d-animation',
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
                    <dt className="text-[#94a3b8] light:text-slate-500">Phone / WhatsApp</dt>
                    <dd className="font-mono font-medium text-[#f8fafc] light:text-[#07192D]">
                      {user.phone || '—'}
                    </dd>
                  </div>
                  <div className="py-3 flex justify-between gap-4">
                    <dt className="text-[#94a3b8] light:text-slate-500">Access Role</dt>
                    <dd className="font-mono text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                      {user.role}
                    </dd>
                  </div>
                </dl>
              )}

              {portalTab === 'security' && (
                <div className="space-y-3 text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  <p>
                    Your authentication token is held securely in page memory and your profile is synced with UWebBox&apos;s backend database.
                  </p>
                  <p>
                    Need to activate a 7-day free trial or switch to a paid package? Use our{' '}
                    <Link
                      href="/contact"
                      className="text-[#38bdf8] light:text-[#0C335A] font-semibold underline underline-offset-4"
                    >
                      trial &amp; support desk
                    </Link>
                    .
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
