'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  CheckCircle2,
  Globe,
  Inbox,
  Layers,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Server,
  Sliders,
  Trash2,
} from 'lucide-react';
import type { UWebBoxService } from '@/lib/catalog-seed';
import type { ServiceCategory } from '@/lib/security';
import { PRIMARY_SUPPORT_EMAIL, type SiteSettings } from '@/lib/site-settings';
import { setClientSession } from '@/lib/client-session';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'client';
}

interface AuthStatusInfo {
  needsAdminSetup: boolean;
  hasEnvAdminPasscode?: boolean;
  adminEmailConfigured?: boolean;
  envAdminMisconfigured?: boolean;
  googleClientConfigured?: boolean;
  jwtSecretConfigured?: boolean;
  geminiConfigured?: boolean;
  storageMode?: 'mongodb' | 'memory';
  smtpConfigured?: boolean;
}

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  serviceInterest: string;
  message: string;
  status: 'new' | 'reviewed' | 'scheduled';
  createdAt: string;
}

type AdminTab = 'site' | 'services' | 'seo' | 'inquiries' | 'environment';

interface AdminDashboardViewProps {
  initialSettings: SiteSettings;
  initialServices: UWebBoxService[];
}

export default function AdminDashboardView({
  initialSettings,
  initialServices,
}: AdminDashboardViewProps) {
  const [statusInfo, setStatusInfo] = useState<AuthStatusInfo | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  // Auth inputs
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState(PRIMARY_SUPPORT_EMAIL);
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // CMS state
  const [activeTab, setActiveTab] = useState<AdminTab>('site');
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [services, setServices] = useState<UWebBoxService[]>(initialServices);
  const [inquiries, setInquiries] = useState<InquiryRecord[] | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  // SEO comma-separated helpers
  const [keywordsText, setKeywordsText] = useState(
    initialSettings.seo.keywords.join(', ')
  );
  const [altNamesText, setAltNamesText] = useState(
    initialSettings.seo.alternateBrandNames.join(', ')
  );

  // Service form (Create or Edit)
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [srvTitle, setSrvTitle] = useState('');
  const [srvCategory, setSrvCategory] =
    useState<ServiceCategory>('ai-automation');
  const [srvSummary, setSrvSummary] = useState('');
  const [srvDeliverables, setSrvDeliverables] = useState('');
  const [srvPricing, setSrvPricing] = useState('Custom deployment');

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data) => {
        if (active) setStatusInfo(data);
      })
      .catch(() => {
        if (active) {
          setStatusInfo({
            needsAdminSetup: true,
            hasEnvAdminPasscode: false,
            googleClientConfigured: false,
            jwtSecretConfigured: false,
            geminiConfigured: false,
            storageMode: 'memory',
            smtpConfigured: false,
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token || !adminUser || adminUser.role !== 'admin') return;
    let active = true;
    const authHeaders = { Authorization: `Bearer ${token}` };

    fetch('/api/inquiries', { headers: authHeaders })
      .then((res) => (res.ok ? res.json() : { inquiries: [] }))
      .then((data) => {
        if (active) setInquiries(data.inquiries || []);
      })
      .catch(() => {
        if (active) setInquiries([]);
      });

    fetch('/api/auth/status', { headers: authHeaders })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setStatusInfo(data);
      })
      .catch(() => {
        // ignore transient status refresh error
      });

    return () => {
      active = false;
    };
  }, [token, adminUser]);

  async function handleAdminAuth(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!statusInfo) return;

    const isClaim = statusInfo.needsAdminSetup;
    if (isClaim && authName.trim().length < 2) {
      setAuthError('Please enter the primary admin name.');
      return;
    }
    if (!authEmail.includes('@')) {
      setAuthError('Please enter a valid admin email.');
      return;
    }
    if (isClaim && authPassword.length < 10) {
      setAuthError('Admin password must be at least 10 characters.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = isClaim ? '/api/auth/admin-setup' : '/api/auth/login';
      const body = isClaim
        ? {
            name: authName.trim(),
            email: authEmail.trim(),
            password: authPassword,
          }
        : { email: authEmail.trim(), password: authPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Admin sign-in failed.');
        return;
      }
      if (data.user?.role !== 'admin') {
        setAuthError('This account does not have administrator privileges.');
        return;
      }

      setToken(data.token);
      setAdminUser(data.user);
      setClientSession({ token: data.token, user: data.user });
      setAuthPassword('');
      setStatusInfo((prev) =>
        prev ? { ...prev, needsAdminSetup: false } : prev
      );
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSaveSiteSettings(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          brandName: settings.brandName,
          legalBrandName: settings.legalBrandName,
          tagline: settings.tagline,
          heroEyebrow: settings.heroEyebrow,
          heroHeadline: settings.heroHeadline,
          heroSubheadline: settings.heroSubheadline,
          heroPrimaryCta: settings.heroPrimaryCta,
          heroSecondaryCta: settings.heroSecondaryCta,
          supportEmail: settings.supportEmail,
          secondaryEmail: settings.secondaryEmail,
          phoneDisplay: settings.phoneDisplay,
          locationLine: settings.locationLine,
          openSource3dUrl: settings.openSource3dUrl,
          openSource3dLabel: settings.openSource3dLabel,
          socials: settings.socials,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.error || 'Could not save site settings.',
        });
        return;
      }
      setSettings(data.settings);
      setFeedback({
        type: 'success',
        text: 'Site content, contact links, and 3D subdomain settings saved live.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while saving settings.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveSeoSettings(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setFeedback(null);

    const keywords = keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    const alternateBrandNames = altNamesText
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          seo: {
            canonicalUrl: settings.seo.canonicalUrl,
            metaTitle: settings.seo.metaTitle,
            metaDescription: settings.seo.metaDescription,
            keywords,
            alternateBrandNames,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.error || 'Could not update SEO settings.',
        });
        return;
      }
      setSettings(data.settings);
      setFeedback({
        type: 'success',
        text: 'SEO metadata, canonical domain, and Web Box / UWebBox Schema.org brand names updated.',
      });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving SEO.' });
    } finally {
      setSaving(false);
    }
  }

  function startEditService(srv: UWebBoxService) {
    setEditingServiceId(srv.id);
    setSrvTitle(srv.title);
    setSrvCategory(srv.category);
    setSrvSummary(srv.summary);
    setSrvDeliverables(srv.deliverables.join('\n'));
    setSrvPricing(srv.pricingNote);
    setFeedback(null);
  }

  function resetServiceForm() {
    setEditingServiceId(null);
    setSrvTitle('');
    setSrvCategory('ai-automation');
    setSrvSummary('');
    setSrvDeliverables('');
    setSrvPricing('Custom deployment');
  }

  async function handleSaveService(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setFeedback(null);

    const deliverables = srvDeliverables
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (deliverables.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Please add at least one deliverable line.',
      });
      setSaving(false);
      return;
    }

    try {
      const isEdit = Boolean(editingServiceId);
      const url = isEdit
        ? `/api/services/${editingServiceId}`
        : '/api/services';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: srvTitle.trim(),
          category: srvCategory,
          summary: srvSummary.trim(),
          deliverables,
          pricingNote: srvPricing.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.error || 'Could not save service.',
        });
        return;
      }

      if (isEdit) {
        setServices((prev) =>
          prev.map((s) => (s.id === editingServiceId ? data.service : s))
        );
        setFeedback({
          type: 'success',
          text: `Updated service "${data.service.title}".`,
        });
      } else {
        setServices((prev) => [...prev, data.service]);
        setFeedback({
          type: 'success',
          text: `Published new service "${data.service.title}".`,
        });
      }
      resetServiceForm();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while saving service.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteService(id: string, title: string) {
    if (!token) return;
    setFeedback(null);
    try {
      const res = await fetch(`/api/services/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({
          type: 'error',
          text: data.error || 'Could not delete service.',
        });
        return;
      }
      setServices((prev) => prev.filter((s) => s.id !== id));
      if (editingServiceId === id) resetServiceForm();
      setFeedback({ type: 'success', text: `Deleted service "${title}".` });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while deleting service.',
      });
    }
  }

  async function handleInquiryStatusChange(
    id: string,
    status: 'new' | 'reviewed' | 'scheduled'
  ) {
    if (!token) return;
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setInquiries((prev) =>
        prev ? prev.map((i) => (i.id === id ? data.inquiry : i)) : prev
      );
    } catch {
      // ignore transient error
    }
  }

  // Unauthenticated Gate
  if (!adminUser || !token) {
    const isClaim = statusInfo?.needsAdminSetup ?? false;
    return (
      <div className="min-h-screen bg-[#031831] text-white flex flex-col justify-center px-6 py-16">
        <div className="max-w-md w-full mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white p-1.5">
                <Image
                  src="/assets/aistudio/uwebbox_logo_bf0c87de.png"
                  alt="UWebBox"
                  width={32}
                  height={32}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 object-contain"
                />
              </span>
              <div>
                <h1 className="font-display text-lg font-bold text-white">
                  UWebBox Private Console
                </h1>
                <p className="text-xs text-sky-300">
                  Restricted CMS & Operations
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="text-xs text-slate-300 hover:text-white underline underline-offset-4"
            >
              Public Site
            </Link>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#052347] p-7 space-y-6">
            {statusInfo === null ? (
              <p className="text-sm text-slate-300">
                Checking server security configuration...
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#00B4FF]">
                    <Lock className="w-3.5 h-3.5" />
                    <span>
                      {isClaim
                        ? 'First-Run Owner Setup'
                        : 'Administrator Authentication'}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {isClaim
                      ? 'Claim Primary Admin Account'
                      : 'Sign in to Dynamic CMS'}
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isClaim
                      ? 'No administrator password is configured yet. Create the first owner account below (hashed with bcrypt on the server; locks automatically once claimed).'
                      : 'Enter your administrator credentials to manage site content, services, SEO metadata, and inquiries.'}
                  </p>
                </div>

                <form
                  onSubmit={handleAdminAuth}
                  noValidate
                  className="space-y-4"
                >
                  {isClaim && (
                    <div>
                      <label
                        htmlFor="admin-name"
                        className="block text-xs font-medium text-slate-200 mb-1.5"
                      >
                        Owner Name
                      </label>
                      <input
                        id="admin-name"
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="e.g. UWebBox Founder"
                        className="w-full h-11 px-3.5 rounded-lg border border-white/15 bg-[#031831] text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0099F7]"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-medium text-slate-200 mb-1.5"
                    >
                      Admin Email
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-white/15 bg-[#031831] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#0099F7]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-password"
                      className="block text-xs font-medium text-slate-200 mb-1.5"
                    >
                      {isClaim
                        ? 'Create Admin Password (min 10 chars)'
                        : 'Admin Password'}
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full h-11 px-3.5 rounded-lg border border-white/15 bg-[#031831] text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#0099F7]"
                    />
                  </div>

                  {authError && (
                    <p role="alert" className="text-sm text-rose-300 font-medium">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full h-11 rounded-lg bg-[#0099F7] hover:bg-[#0B56B3] text-[#021022] hover:text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {authLoading
                      ? 'Authenticating...'
                      : isClaim
                        ? 'Claim Owner Console'
                        : 'Unlock Admin Dashboard'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Dynamic CMS Dashboard
  return (
    <div className="min-h-screen bg-[#F6F9FC] text-[#031831]">
      {/* Private Admin Top Bar */}
      <header className="sticky top-0 z-40 bg-[#031831] text-white border-b border-[#0B56B3]/40">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white p-1">
              <Image
                src="/assets/aistudio/uwebbox_logo_bf0c87de.png"
                alt="UWebBox"
                width={24}
                height={24}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain"
              />
            </span>
            <span className="font-display text-sm font-bold tracking-tight">
              UWebBox Dynamic CMS
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs shrink-0">
            <Link
              href="/"
              className="text-sky-300 hover:text-white transition-colors whitespace-nowrap"
            >
              View Live Site
            </Link>
            <span className="hidden sm:inline text-slate-400">·</span>
            <span className="hidden sm:inline text-slate-300 truncate max-w-[180px]">
              {adminUser.email}
            </span>
            <button
              type="button"
              onClick={() => {
                setToken(null);
                setAdminUser(null);
                setInquiries(null);
                setClientSession(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 py-10 space-y-8">
        {/* Dashboard Tab Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#031831] tracking-tight">
              Site Control Center
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Update homepage content, services, Open Source 3D subdomain, SEO
              metadata, and client inquiries dynamically.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Admin CMS sections"
            className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-200/75 rounded-lg w-fit shrink-0"
          >
            {(
              [
                { id: 'site', label: 'Site & Hero', icon: Sliders },
                { id: 'services', label: 'Services', icon: Layers },
                { id: 'seo', label: 'SEO & Brand', icon: Globe },
                { id: 'inquiries', label: 'Inquiries', icon: Inbox },
                { id: 'environment', label: 'Server Env', icon: Server },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-[#031831] shadow-sm'
                      : 'text-slate-600 hover:text-[#031831]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: SITE CONTENT, CONTACT & SUBDOMAIN */}
        {activeTab === 'site' && (
          <form
            onSubmit={handleSaveSiteSettings}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="cms-brand"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Brand Display Name
                </label>
                <input
                  id="cms-brand"
                  type="text"
                  value={settings.brandName}
                  onChange={(e) =>
                    setSettings({ ...settings, brandName: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="cms-legal"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Domain / Legal Brand Name
                </label>
                <input
                  id="cms-legal"
                  type="text"
                  value={settings.legalBrandName}
                  onChange={(e) =>
                    setSettings({ ...settings, legalBrandName: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cms-hero-eyebrow"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Hero Top Line
              </label>
              <input
                id="cms-hero-eyebrow"
                type="text"
                value={settings.heroEyebrow}
                onChange={(e) =>
                  setSettings({ ...settings, heroEyebrow: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="cms-hero-headline"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Hero Headline
              </label>
              <input
                id="cms-hero-headline"
                type="text"
                value={settings.heroHeadline}
                onChange={(e) =>
                  setSettings({ ...settings, heroHeadline: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="cms-hero-sub"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Hero Subheadline
              </label>
              <textarea
                id="cms-hero-sub"
                rows={3}
                value={settings.heroSubheadline}
                onChange={(e) =>
                  setSettings({ ...settings, heroSubheadline: e.target.value })
                }
                className="w-full p-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-200">
              <div>
                <label
                  htmlFor="cms-email-1"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Primary Support Email
                </label>
                <input
                  id="cms-email-1"
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, supportEmail: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="cms-email-2"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Secondary / Gmail Contact
                </label>
                <input
                  id="cms-email-2"
                  type="email"
                  value={settings.secondaryEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, secondaryEmail: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-200">
              <div>
                <label
                  htmlFor="cms-3d-url"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Open Source 3D Studio Subdomain URL
                </label>
                <input
                  id="cms-3d-url"
                  type="url"
                  value={settings.openSource3dUrl}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      openSource3dUrl: e.target.value,
                    })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label
                  htmlFor="cms-3d-label"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Open Source 3D Project Title
                </label>
                <input
                  id="cms-3d-label"
                  type="text"
                  value={settings.openSource3dLabel}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      openSource3dLabel: e.target.value,
                    })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
              {(
                ['facebook', 'instagram', 'youtube', 'telegram'] as const
              ).map((net) => (
                <div key={net}>
                  <label
                    htmlFor={`cms-social-${net}`}
                    className="block text-xs font-medium text-slate-700 mb-1.5 capitalize"
                  >
                    {net} URL
                  </label>
                  <input
                    id={`cms-social-${net}`}
                    type="url"
                    value={settings.socials[net]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        socials: {
                          ...settings.socials,
                          [net]: e.target.value,
                        },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-lg bg-[#0B56B3] hover:bg-[#031831] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving Changes...' : 'Save Site & Brand Settings'}
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: SERVICES CATALOG CRUD */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveService}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#031831]">
                  {editingServiceId ? 'Edit Service' : 'Add New Service'}
                </h2>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className="text-xs text-slate-500 hover:text-[#031831] cursor-pointer"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div>
                <label
                  htmlFor="srv-title"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Service Title
                </label>
                <input
                  id="srv-title"
                  type="text"
                  required
                  value={srvTitle}
                  onChange={(e) => setSrvTitle(e.target.value)}
                  placeholder="e.g. Direct Text-to-Call AI Engine"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="srv-cat"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="srv-cat"
                    value={srvCategory}
                    onChange={(e) =>
                      setSrvCategory(e.target.value as ServiceCategory)
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="ai-automation">AI & Meta Automation</option>
                    <option value="web-commerce">Web & Courier APIs</option>
                    <option value="products-tools">Products & Tools</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="srv-pricing"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Pricing Label
                  </label>
                  <input
                    id="srv-pricing"
                    type="text"
                    required
                    value={srvPricing}
                    onChange={(e) => setSrvPricing(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="srv-summary"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Description
                </label>
                <textarea
                  id="srv-summary"
                  rows={3}
                  required
                  value={srvSummary}
                  onChange={(e) => setSrvSummary(e.target.value)}
                  placeholder="Concrete description of what this service delivers..."
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="srv-deliv"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Deliverables (one per line)
                </label>
                <textarea
                  id="srv-deliv"
                  rows={3}
                  required
                  value={srvDeliverables}
                  onChange={(e) => setSrvDeliverables(e.target.value)}
                  placeholder={'Meta Graph webhook setup\nAutomated order confirmation'}
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-1.5 h-10 rounded-lg bg-[#0B56B3] hover:bg-[#031831] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {editingServiceId ? 'Save Service Updates' : 'Publish Service'}
                </span>
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#0B56B3]">
                        {srv.number}.
                      </span>{' '}
                      {srv.categoryLabel} · {srv.pricingNote}
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#031831]">
                      {srv.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {srv.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={`Edit ${srv.title}`}
                      onClick={() => startEditService(srv)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-[#0B56B3] hover:border-[#0B56B3] cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${srv.title}`}
                      onClick={() => handleDeleteService(srv.id, srv.title)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-red-700 hover:border-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SEO & BRAND SEARCH DISAMBIGUATION */}
        {activeTab === 'seo' && (
          <form
            onSubmit={handleSaveSeoSettings}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[#031831]">
                Google Search Ranking & Brand Disambiguation (Web Box / UWebBox)
              </h2>
              <p className="text-xs text-slate-600">
                Updates live HTML metadata, OpenGraph, sitemap.xml, robots.txt,
                and Schema.org JSON-LD Organization alternateName signals.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="seo-canonical"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Canonical Domain URL
                </label>
                <input
                  id="seo-canonical"
                  type="url"
                  value={settings.seo.canonicalUrl}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, canonicalUrl: e.target.value },
                    })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label
                  htmlFor="seo-title"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Default Meta Title
                </label>
                <input
                  id="seo-title"
                  type="text"
                  value={settings.seo.metaTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      seo: { ...settings.seo, metaTitle: e.target.value },
                    })
                  }
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="seo-desc"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Meta Description
              </label>
              <textarea
                id="seo-desc"
                rows={3}
                value={settings.seo.metaDescription}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    seo: { ...settings.seo, metaDescription: e.target.value },
                  })
                }
                className="w-full p-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="seo-alt"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Alternate Brand Names for Google (comma-separated)
              </label>
              <input
                id="seo-alt"
                type="text"
                value={altNamesText}
                onChange={(e) => setAltNamesText(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="seo-keywords"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Target SEO Keywords (comma-separated)
              </label>
              <textarea
                id="seo-keywords"
                rows={3}
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                className="w-full p-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-[#0B56B3] hover:bg-[#031831] text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Updating SEO...' : 'Save SEO & Schema.org Config'}
            </button>
          </form>
        )}

        {/* TAB 4: CLIENT INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
            {inquiries === null ? (
              <p className="p-6 text-sm text-slate-500">
                Loading client inquiries...
              </p>
            ) : inquiries.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No project briefs submitted yet.
              </p>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-[#031831]">
                        {inq.name}
                      </span>
                      {inq.company && (
                        <>
                          <span>·</span>
                          <span>{inq.company}</span>
                        </>
                      )}
                      <span>·</span>
                      <span className="font-mono">{inq.phone}</span>
                      <span>·</span>
                      <span>{inq.email}</span>
                    </div>
                    <p className="text-xs font-medium text-[#0B56B3]">
                      {inq.serviceInterest}
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed max-w-2xl">
                      {inq.message}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <label
                      htmlFor={`inq-status-${inq.id}`}
                      className="sr-only"
                    >
                      Status for {inq.name}
                    </label>
                    <select
                      id={`inq-status-${inq.id}`}
                      value={inq.status}
                      onChange={(e) =>
                        handleInquiryStatusChange(
                          inq.id,
                          e.target.value as 'new' | 'reviewed' | 'scheduled'
                        )
                      }
                      className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-medium text-[#031831]"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="scheduled">Call Scheduled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 5: ENVIRONMENT & SECURITY */}
        {activeTab === 'environment' && statusInfo && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[#031831]">
                Server Environment & Persistence Status
              </h2>
              <p className="text-xs text-slate-600">
                Read-only verification of server-side secrets configured in
                deployment environment variables. Secret values are never
                exposed to the browser.
              </p>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
              {[
                {
                  name: 'Database Storage',
                  detail: 'MONGODB_URI',
                  state:
                    statusInfo.storageMode === 'mongodb'
                      ? 'Connected (MongoDB)'
                      : 'In-Memory Preview Mode',
                },
                {
                  name: 'JWT Signing Secret',
                  detail: 'JWT_SECRET',
                  state: statusInfo.jwtSecretConfigured
                    ? 'Configured'
                    : 'Ephemeral Runtime Key',
                },
                {
                  name: 'Admin Env Credentials',
                  detail: 'ADMIN_EMAIL + ADMIN_PASSCODE',
                  state: statusInfo.envAdminMisconfigured
                    ? 'Misconfigured (ADMIN_EMAIL Required)'
                    : statusInfo.hasEnvAdminPasscode
                      ? 'Bound & Configured in Env'
                      : 'Using Claimed Admin Account',
                },
                {
                  name: 'Transactional SMTP Mail',
                  detail: 'SMTP_HOST / SMTP_USER / SMTP_PASS',
                  state: statusInfo.smtpConfigured
                    ? 'Configured'
                    : 'Optional · Not Set Yet',
                },
                {
                  name: 'Google Sign-In OAuth',
                  detail: 'GOOGLE_CLIENT_ID',
                  state: statusInfo.googleClientConfigured
                    ? 'Configured'
                    : 'Optional · Not Set Yet',
                },
                {
                  name: 'AI Lab Server Key',
                  detail: 'GEMINI_API_KEY',
                  state: statusInfo.geminiConfigured
                    ? 'Configured'
                    : 'Optional · Not Set Yet',
                },
              ].map((row) => (
                <div
                  key={row.name}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-medium text-[#031831]">{row.name}</p>
                    <p className="font-mono text-xs text-slate-500">
                      {row.detail}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#0B56B3]">
                    {row.state}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
