'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Home,
  Inbox,
  Layers,
  Lock,
  LogOut,
  Phone,
  Plus,
  Save,
  Search,
  Server,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  cloneDefaultCmsContent,
  type CmsContent,
  type CmsContentUpdateInput,
  type CmsCoreServiceItem,
  type CmsHeroTab,
  type CmsIconName,
  type CmsPrincipleItem,
  type CmsProductItem,
  type CmsServicePackageTier,
  type CmsSoftwareCapability,
  type CmsSoftwareDemoItem,
  type CmsWhyPillar,
} from '@/lib/cms-content';
import {
  DEFAULT_SITE_SETTINGS,
  PRIMARY_SUPPORT_EMAIL,
  type SiteSettings,
} from '@/lib/site-settings';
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

type AdminTab =
  | 'home'
  | 'software'
  | 'products'
  | 'services'
  | 'about-contact'
  | 'seo-pixel'
  | 'inquiries'
  | 'system';

const ICON_CHOICES: CmsIconName[] = [
  'globe',
  'bot',
  'phone',
  'shield',
  'box',
  'eye',
  'sparkles',
  'zap',
  'chart',
  'truck',
  'layers',
  'code',
  'cpu',
];

function moveArrayItem<T>(arr: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [picked] = copy.splice(index, 1);
  copy.splice(target, 0, picked);
  return copy;
}

function linesToArray(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function arrayToLines(items: string[]): string {
  return items.join('\n');
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export default function AdminDashboardView() {
  const [statusInfo, setStatusInfo] = useState<AuthStatusInfo | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  // Auth form state
  const [authName, setAuthName] = useState('UWebBox Admin');
  const [authEmail, setAuthEmail] = useState(PRIMARY_SUPPORT_EMAIL);
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Loaded ONLY after admin login (zero pre-login data in client DOM)
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [cms, setCms] = useState<CmsContent>(() => cloneDefaultCmsContent());
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Comma-separated SEO helpers
  const [keywordsText, setKeywordsText] = useState(
    DEFAULT_SITE_SETTINGS.seo.keywords.join(', ')
  );
  const [altNamesText, setAltNamesText] = useState(
    DEFAULT_SITE_SETTINGS.seo.alternateBrandNames.join(', ')
  );

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data) => {
        if (active) setStatusInfo(data);
      })
      .catch(() => {
        if (active) setStatusInfo({ needsAdminSetup: true });
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token || !adminUser || adminUser.role !== 'admin') return;
    let active = true;
    queueMicrotask(() => {
      if (active) setLoadingWorkspace(true);
    });
    const headers = { Authorization: `Bearer ${token}` };

    Promise.all([
      fetch('/api/site-settings', { headers }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch('/api/cms', { headers }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/inquiries', { headers }).then((r) =>
        r.ok ? r.json() : { inquiries: [] }
      ),
      fetch('/api/auth/status', { headers }).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([settingsRes, cmsRes, inqRes, statusRes]) => {
        if (!active) return;
        if (settingsRes?.settings) {
          setSettings(settingsRes.settings);
          setKeywordsText((settingsRes.settings.seo?.keywords || []).join(', '));
          setAltNamesText(
            (settingsRes.settings.seo?.alternateBrandNames || []).join(', ')
          );
        }
        if (cmsRes?.cms) {
          setCms(cmsRes.cms);
        }
        if (inqRes?.inquiries) {
          setInquiries(inqRes.inquiries);
        }
        if (statusRes) {
          setStatusInfo(statusRes);
        }
      })
      .finally(() => {
        if (active) setLoadingWorkspace(false);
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
      setAuthError('Please enter an administrator name.');
      return;
    }
    if (!authEmail.includes('@')) {
      setAuthError('Please enter a valid admin email.');
      return;
    }
    if (isClaim && authPassword.length < 10) {
      setAuthError('First-time setup password must be at least 10 characters.');
      return;
    }
    if (!isClaim && authPassword.length < 1) {
      setAuthError('Please enter your admin password.');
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
        setAuthError(data.error || 'Admin authentication failed.');
        return;
      }
      if (data.user?.role !== 'admin') {
        setAuthError('Access denied. Administrator role required.');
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
      setAuthError('Network error while connecting to admin authentication.');
    } finally {
      setAuthLoading(false);
    }
  }

  function handleSignOut() {
    setToken(null);
    setAdminUser(null);
    setClientSession(null);
    setFeedback(null);
  }

  async function saveCmsPatch(
    patch: CmsContentUpdateInput,
    successMessage: string
  ) {
    if (!token) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/cms', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.error || 'Could not save CMS update.',
        });
        return;
      }
      setCms(data.cms);
      setFeedback({ type: 'success', text: successMessage });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while saving CMS changes.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function saveSettingsPatch(
    patch: Record<string, unknown>,
    successMessage: string
  ) {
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
        body: JSON.stringify(patch),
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
      setFeedback({ type: 'success', text: successMessage });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error while saving site settings.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function updateInquiryStatus(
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
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch {
      // ignore transient error
    }
  }

  // =========================================================================
  // LOCKED PRIVATE GATE — NO BACKEND DATA VISIBLE TO UNAUTHENTICATED VISITORS
  // =========================================================================
  if (!token || !adminUser || adminUser.role !== 'admin') {
    const isClaim = Boolean(statusInfo?.needsAdminSetup);
    return (
      <div className="min-h-screen bg-[#07192D] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-[#0b2340] border border-white/15 p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-400/15 border border-sky-300/25 text-xs font-semibold text-sky-300">
              <Lock className="w-3.5 h-3.5" />
              <span>Restricted UWebBox Backend</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {isClaim ? 'Initialize Admin Access' : 'Administrator Sign In'}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isClaim
                ? 'No administrator account is registered yet. Set up your private UWebBox admin credentials below.'
                : 'Authorized administrators only. Enter your admin email and password to unlock the UWebBox CMS.'}
            </p>
          </div>

          <form onSubmit={handleAdminAuth} className="space-y-4">
            {isClaim && (
              <div>
                <label className="block text-xs font-medium text-slate-200 mb-1">
                  Admin Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg bg-[#07192D] border border-white/20 text-sm text-white focus:outline-none focus:border-sky-400"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="support@uwebbox.com"
                className="w-full h-11 px-3.5 rounded-lg bg-[#07192D] border border-white/20 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••••"
                className="w-full h-11 px-3.5 rounded-lg bg-[#07192D] border border-white/20 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-lg p-3"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading || !statusInfo}
              className="w-full h-11 rounded-lg bg-white hover:bg-sky-50 text-[#0C335A] text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading
                ? 'Verifying...'
                : isClaim
                  ? 'Create Admin & Unlock Console'
                  : 'Unlock Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED DYNAMIC CMS CONTROL CENTER
  // =========================================================================
  const NAV_TABS: { id: AdminTab; label: string; icon: typeof Home; count?: number }[] = [
    { id: 'products', label: 'Products (/products)', icon: Box, count: cms.products.length },
    { id: 'software', label: 'Software Hub (/software)', icon: Sparkles, count: cms.softwareHub.demos.length },
    { id: 'services', label: 'Services & Packages', icon: Layers, count: cms.coreServices.length },
    { id: 'home', label: 'Home Page (/)', icon: Home },
    { id: 'about-contact', label: 'About & Contact', icon: Phone },
    { id: 'seo-pixel', label: 'SEO & Meta Pixel', icon: Search },
    { id: 'inquiries', label: 'Trial & Leads', icon: Inbox, count: inquiries.length },
    { id: 'system', label: 'System & Security', icon: Server },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#07192D]">
      {/* Top Private Admin Bar */}
      <header className="sticky top-0 z-40 bg-[#07192D] text-white border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#195996] font-display font-bold text-sm">
              U
            </span>
            <div>
              <p className="font-display text-sm font-bold leading-tight">
                UWebBox Dynamic CMS Console
              </p>
              <p className="text-[11px] text-slate-300">
                Signed in as {adminUser.email} · Private Route (/admin-uwebbox)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>View Live Site</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-xs font-semibold text-rose-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Console</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1320px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-3 space-y-1 lg:sticky lg:top-24">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setActiveTab(tab.id);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0C335A] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {loadingWorkspace && (
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-xs font-medium text-[#0C335A]">
              Loading latest CMS data...
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`p-4 rounded-xl border text-sm font-medium flex items-center gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback.text}</span>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 1: PRODUCTS (/products + Home Secondary Product Cards)      */}
          {/* =============================================================== */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#07192D]">
                      Products Catalog &amp; Serial Order (/products)
                    </h2>
                    <p className="text-xs text-slate-600">
                      Launch new software products, edit categories/subcategories, hide or show items, and use ↑ / ↓ to change which product appears first (#01).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveCmsPatch(
                        {
                          productsPage: cms.productsPage,
                          products: cms.products,
                        },
                        'Products page header, items, and serial order deployed live!'
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C335A] hover:bg-[#124476] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Deploying...' : 'Save & Deploy Products'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Page Eyebrow
                    </label>
                    <input
                      type="text"
                      value={cms.productsPage.eyebrow}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          productsPage: {
                            ...cms.productsPage,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Page Headline
                    </label>
                    <input
                      type="text"
                      value={cms.productsPage.headline}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          productsPage: {
                            ...cms.productsPage,
                            headline: e.target.value,
                          },
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Page Subheadline
                    </label>
                    <textarea
                      rows={2}
                      value={cms.productsPage.subheadline}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          productsPage: {
                            ...cms.productsPage,
                            subheadline: e.target.value,
                          },
                        })
                      }
                      className="w-full p-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600">
                  Product Cards ({cms.products.length}) — Ordered Top to Bottom
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const newProd: CmsProductItem = {
                      id: makeId('prod'),
                      slug: `new-software-${cms.products.length + 1}`,
                      name: 'New UWebBox Software Product',
                      category: 'Business Software',
                      subcategory: 'SaaS Module',
                      availability: '7-Day Free Trial Available',
                      shortDescription:
                        'Short summary shown on home page and product previews.',
                      description:
                        'Detailed description of your new software product, who it helps, and how clients can start a 7-day free trial.',
                      features: [
                        'Key feature or capability #1',
                        'Key feature or capability #2',
                        '7-day free trial & dedicated support',
                      ],
                      licenseType: 'UWebBox Cloud Software',
                      pricingModel: '7-Day Free Trial · Subscription',
                      platform: 'Desktop & mobile web browsers',
                      productHref: '/software',
                      ctaLabel: 'Open Software',
                      icon: 'sparkles',
                      isPrimaryHighlight: false,
                      isComingSoon: false,
                      showOnHome: true,
                      visible: true,
                    };
                    setCms({ ...cms, products: [...cms.products, newProd] });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Launch New Product</span>
                </button>
              </div>

              <div className="space-y-4">
                {cms.products.map((prod, idx) => (
                  <div
                    key={prod.id}
                    className={`bg-white border rounded-2xl p-6 space-y-4 ${
                      prod.visible
                        ? 'border-slate-200'
                        : 'border-amber-300 bg-amber-50/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-[#0C335A] text-white font-mono text-xs font-bold">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-display font-bold text-base text-[#07192D]">
                          {prod.name}
                        </span>
                        {!prod.visible && (
                          <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 text-[11px] font-semibold">
                            Hidden from public
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Move Up"
                          disabled={idx === 0}
                          onClick={() =>
                            setCms({
                              ...cms,
                              products: moveArrayItem(cms.products, idx, -1),
                            })
                          }
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Move Down"
                          disabled={idx === cms.products.length - 1}
                          onClick={() =>
                            setCms({
                              ...cms,
                              products: moveArrayItem(cms.products, idx, 1),
                            })
                          }
                          className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cms.products];
                            next[idx] = { ...prod, visible: !prod.visible };
                            setCms({ ...cms, products: next });
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                        >
                          {prod.visible ? (
                            <>
                              <Eye className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-700" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCms({
                              ...cms,
                              products: cms.products.filter(
                                (p) => p.id !== prod.id
                              ),
                            })
                          }
                          className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Product Name
                        </label>
                        <input
                          type="text"
                          value={prod.name}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = { ...prod, name: e.target.value };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Category
                        </label>
                        <input
                          type="text"
                          value={prod.category}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = { ...prod, category: e.target.value };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Subcategory
                        </label>
                        <input
                          type="text"
                          value={prod.subcategory}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = { ...prod, subcategory: e.target.value };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Availability Badge
                        </label>
                        <input
                          type="text"
                          value={prod.availability}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              availability: e.target.value,
                            };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Target URL (e.g. /software or /eye-chart)
                        </label>
                        <input
                          type="text"
                          value={prod.productHref}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = { ...prod, productHref: e.target.value };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Button Text &amp; Icon
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={prod.ctaLabel}
                            onChange={(e) => {
                              const next = [...cms.products];
                              next[idx] = { ...prod, ctaLabel: e.target.value };
                              setCms({ ...cms, products: next });
                            }}
                            className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-sm"
                          />
                          <select
                            value={prod.icon}
                            onChange={(e) => {
                              const next = [...cms.products];
                              next[idx] = {
                                ...prod,
                                icon: e.target.value as CmsIconName,
                              };
                              setCms({ ...cms, products: next });
                            }}
                            className="h-10 px-2 rounded-lg border border-slate-300 text-xs"
                          >
                            {ICON_CHOICES.map((ic) => (
                              <option key={ic} value={ic}>
                                {ic}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Edition Label
                        </label>
                        <input
                          type="text"
                          value={prod.licenseType}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              licenseType: e.target.value,
                            };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Deployment / Trial Label
                        </label>
                        <input
                          type="text"
                          value={prod.pricingModel}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              pricingModel: e.target.value,
                            };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Platform Compatibility
                        </label>
                        <input
                          type="text"
                          value={prod.platform}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = { ...prod, platform: e.target.value };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Short Description (Home Page Card)
                        </label>
                        <textarea
                          rows={2}
                          value={prod.shortDescription}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              shortDescription: e.target.value,
                            };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                        />
                        <label className="block text-xs font-semibold text-slate-700 mt-2 mb-1">
                          Full Description (/products Page)
                        </label>
                        <textarea
                          rows={3}
                          value={prod.description}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              description: e.target.value,
                            };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Bullet Features (One feature per line)
                        </label>
                        <textarea
                          rows={6}
                          value={arrayToLines(prod.features)}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              features: linesToArray(e.target.value),
                            };
                            setCms({ ...cms, products: next });
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-medium text-slate-700">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prod.showOnHome}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              showOnHome: e.target.checked,
                            };
                            setCms({ ...cms, products: next });
                          }}
                        />
                        <span>Show as secondary card on Home Page</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prod.isPrimaryHighlight}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              isPrimaryHighlight: e.target.checked,
                            };
                            setCms({ ...cms, products: next });
                          }}
                        />
                        <span>Highlight border on /products</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={prod.isComingSoon}
                          onChange={(e) => {
                            const next = [...cms.products];
                            next[idx] = {
                              ...prod,
                              isComingSoon: e.target.checked,
                            };
                            setCms({ ...cms, products: next });
                          }}
                        />
                        <span>Mark as &quot;Coming Soon&quot;</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 2: SOFTWARE HUB (/software — Demos & Capabilities Order)    */}
          {/* =============================================================== */}
          {activeTab === 'software' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#07192D]">
                      Software Hub (/software) — Demos &amp; Serial Order
                    </h2>
                    <p className="text-xs text-slate-600">
                      Control the /software hero, included website features, interactive demos order (↑ / ↓), and capability cards.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveCmsPatch(
                        { softwareHub: cms.softwareHub },
                        'Software Hub (/software) deployed live!'
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C335A] hover:bg-[#124476] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Deploying...' : 'Save Software Hub'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Eyebrow
                    </label>
                    <input
                      type="text"
                      value={cms.softwareHub.eyebrow}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          softwareHub: {
                            ...cms.softwareHub,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Right Box Heading
                    </label>
                    <input
                      type="text"
                      value={cms.softwareHub.includedTitle}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          softwareHub: {
                            ...cms.softwareHub,
                            includedTitle: e.target.value,
                          },
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      value={cms.softwareHub.headline}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          softwareHub: {
                            ...cms.softwareHub,
                            headline: e.target.value,
                          },
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Subheadline
                    </label>
                    <textarea
                      rows={4}
                      value={cms.softwareHub.subheadline}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          softwareHub: {
                            ...cms.softwareHub,
                            subheadline: e.target.value,
                          },
                        })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Included Website Features (One per line)
                    </label>
                    <textarea
                      rows={4}
                      value={arrayToLines(cms.softwareHub.includedBullets)}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          softwareHub: {
                            ...cms.softwareHub,
                            includedBullets: linesToArray(e.target.value),
                          },
                        })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Interactive Demos inside /software */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#07192D]">
                    Interactive Demos inside /software ({cms.softwareHub.demos.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextDemo: CmsSoftwareDemoItem = {
                        id: makeId('demo'),
                        badge: 'Live Interactive Demo',
                        title: 'New Software Demo',
                        description:
                          'Describe what visitors can test in this interactive demo.',
                        href: '/software',
                        ctaLabel: 'Open Demo',
                        icon: 'sparkles',
                        live: true,
                        visible: true,
                      };
                      setCms({
                        ...cms,
                        softwareHub: {
                          ...cms.softwareHub,
                          demos: [...cms.softwareHub.demos, nextDemo],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Software Demo</span>
                  </button>
                </div>

                {cms.softwareHub.demos.map((demo, idx) => (
                  <div
                    key={demo.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#0C335A]">
                        Demo #{String(idx + 1).padStart(2, '0')} — {demo.title}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                demos: moveArrayItem(
                                  cms.softwareHub.demos,
                                  idx,
                                  -1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cms.softwareHub.demos.length - 1}
                          onClick={() =>
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                demos: moveArrayItem(
                                  cms.softwareHub.demos,
                                  idx,
                                  1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cms.softwareHub.demos];
                            next[idx] = { ...demo, visible: !demo.visible };
                            setCms({
                              ...cms,
                              softwareHub: { ...cms.softwareHub, demos: next },
                            });
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          {demo.visible ? 'Published' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                demos: cms.softwareHub.demos.filter(
                                  (d) => d.id !== demo.id
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-rose-200 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        value={demo.title}
                        placeholder="Demo Title"
                        onChange={(e) => {
                          const next = [...cms.softwareHub.demos];
                          next[idx] = { ...demo, title: e.target.value };
                          setCms({
                            ...cms,
                            softwareHub: { ...cms.softwareHub, demos: next },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={demo.badge}
                        placeholder="Badge"
                        onChange={(e) => {
                          const next = [...cms.softwareHub.demos];
                          next[idx] = { ...demo, badge: e.target.value };
                          setCms({
                            ...cms,
                            softwareHub: { ...cms.softwareHub, demos: next },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={demo.href}
                        placeholder="/software/..."
                        onChange={(e) => {
                          const next = [...cms.softwareHub.demos];
                          next[idx] = { ...demo, href: e.target.value };
                          setCms({
                            ...cms,
                            softwareHub: { ...cms.softwareHub, demos: next },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={demo.ctaLabel}
                          placeholder="Button Label"
                          onChange={(e) => {
                            const next = [...cms.softwareHub.demos];
                            next[idx] = { ...demo, ctaLabel: e.target.value };
                            setCms({
                              ...cms,
                              softwareHub: { ...cms.softwareHub, demos: next },
                            });
                          }}
                          className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                        />
                        <select
                          value={demo.icon}
                          onChange={(e) => {
                            const next = [...cms.softwareHub.demos];
                            next[idx] = {
                              ...demo,
                              icon: e.target.value as CmsIconName,
                            };
                            setCms({
                              ...cms,
                              softwareHub: { ...cms.softwareHub, demos: next },
                            });
                          }}
                          className="h-9 px-2 rounded-lg border border-slate-300 text-xs"
                        >
                          {ICON_CHOICES.map((ic) => (
                            <option key={ic} value={ic}>
                              {ic}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <input
                        type="text"
                        value={demo.description}
                        onChange={(e) => {
                          const next = [...cms.softwareHub.demos];
                          next[idx] = { ...demo, description: e.target.value };
                          setCms({
                            ...cms,
                            softwareHub: { ...cms.softwareHub, demos: next },
                          });
                        }}
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <label className="inline-flex items-center gap-1.5 text-xs font-medium shrink-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={demo.live}
                          onChange={(e) => {
                            const next = [...cms.softwareHub.demos];
                            next[idx] = { ...demo, live: e.target.checked };
                            setCms({
                              ...cms,
                              softwareHub: { ...cms.softwareHub, demos: next },
                            });
                          }}
                        />
                        <span>Green &quot;Live&quot; Badge</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>

              {/* Capabilities inside /software */}
              <div className="space-y-3 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#07192D]">
                    Ecosystem Capability Cards ({cms.softwareHub.capabilities.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextCap: CmsSoftwareCapability = {
                        id: makeId('cap'),
                        title: 'New Ecosystem Capability',
                        summary:
                          'Explain how this module helps e-commerce or business teams.',
                        href: '/services',
                        ctaLabel: 'Learn More',
                        icon: 'layers',
                        visible: true,
                      };
                      setCms({
                        ...cms,
                        softwareHub: {
                          ...cms.softwareHub,
                          capabilities: [
                            ...cms.softwareHub.capabilities,
                            nextCap,
                          ],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Capability</span>
                  </button>
                </div>

                {cms.softwareHub.capabilities.map((cap, idx) => (
                  <div
                    key={cap.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#0C335A]">
                        #{String(idx + 1).padStart(2, '0')} — {cap.title}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                capabilities: moveArrayItem(
                                  cms.softwareHub.capabilities,
                                  idx,
                                  -1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            idx === cms.softwareHub.capabilities.length - 1
                          }
                          onClick={() =>
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                capabilities: moveArrayItem(
                                  cms.softwareHub.capabilities,
                                  idx,
                                  1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cms.softwareHub.capabilities];
                            next[idx] = { ...cap, visible: !cap.visible };
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                capabilities: next,
                              },
                            });
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          {cap.visible ? 'Published' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                capabilities:
                                  cms.softwareHub.capabilities.filter(
                                    (c) => c.id !== cap.id
                                  ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-rose-200 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={cap.title}
                        onChange={(e) => {
                          const next = [...cms.softwareHub.capabilities];
                          next[idx] = { ...cap, title: e.target.value };
                          setCms({
                            ...cms,
                            softwareHub: {
                              ...cms.softwareHub,
                              capabilities: next,
                            },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={cap.href}
                        onChange={(e) => {
                          const next = [...cms.softwareHub.capabilities];
                          next[idx] = { ...cap, href: e.target.value };
                          setCms({
                            ...cms,
                            softwareHub: {
                              ...cms.softwareHub,
                              capabilities: next,
                            },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={cap.ctaLabel}
                          onChange={(e) => {
                            const next = [...cms.softwareHub.capabilities];
                            next[idx] = { ...cap, ctaLabel: e.target.value };
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                capabilities: next,
                              },
                            });
                          }}
                          className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                        />
                        <select
                          value={cap.icon}
                          onChange={(e) => {
                            const next = [...cms.softwareHub.capabilities];
                            next[idx] = {
                              ...cap,
                              icon: e.target.value as CmsIconName,
                            };
                            setCms({
                              ...cms,
                              softwareHub: {
                                ...cms.softwareHub,
                                capabilities: next,
                              },
                            });
                          }}
                          className="h-9 px-2 rounded-lg border border-slate-300 text-xs"
                        >
                          {ICON_CHOICES.map((ic) => (
                            <option key={ic} value={ic}>
                              {ic}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      value={cap.summary}
                      onChange={(e) => {
                        const next = [...cms.softwareHub.capabilities];
                        next[idx] = { ...cap, summary: e.target.value };
                        setCms({
                          ...cms,
                          softwareHub: {
                            ...cms.softwareHub,
                            capabilities: next,
                          },
                        });
                      }}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 3: SERVICES & PACKAGES (/services + Home Services)          */}
          {/* =============================================================== */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#07192D]">
                      Services &amp; Packages (/services + Home Page Services)
                    </h2>
                    <p className="text-xs text-slate-600">
                      Add 5th, 6th, or more services, edit categories &amp; subcategories, hide/show items, and reorder serial (↑ / ↓) across both Home and /services.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveCmsPatch(
                        {
                          servicesPage: cms.servicesPage,
                          servicePackages: cms.servicePackages,
                          coreServices: cms.coreServices,
                        },
                        'Services, packages, and Home service cards deployed live!'
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C335A] hover:bg-[#124476] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Deploying...' : 'Save Services & Packages'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Eyebrow
                    </label>
                    <input
                      type="text"
                      value={cms.servicesPage.eyebrow}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          servicesPage: {
                            ...cms.servicesPage,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Headline
                    </label>
                    <input
                      type="text"
                      value={cms.servicesPage.headline}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          servicesPage: {
                            ...cms.servicesPage,
                            headline: e.target.value,
                          },
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Subheadline
                    </label>
                    <textarea
                      rows={2}
                      value={cms.servicesPage.subheadline}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          servicesPage: {
                            ...cms.servicesPage,
                            subheadline: e.target.value,
                          },
                        })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Individual Services */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#07192D]">
                    Individual Services ({cms.coreServices.length}) — Shown on Home &amp; /services
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSrv: CmsCoreServiceItem = {
                        id: makeId('csrv'),
                        category: 'Business Automation',
                        subcategory: 'Custom Workflow',
                        badge: '7-Day Free Trial Available',
                        title: 'New UWebBox Service',
                        summary:
                          'Explain what this service delivers and how clients benefit.',
                        points: [
                          'Deliverable or benefit #1',
                          'Deliverable or benefit #2',
                          '7-day free trial included',
                        ],
                        href: '/contact',
                        ctaLabel: 'Start 7-Day Free Trial',
                        icon: 'sparkles',
                        showOnHome: true,
                        visible: true,
                      };
                      setCms({
                        ...cms,
                        coreServices: [...cms.coreServices, nextSrv],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Service</span>
                  </button>
                </div>

                {cms.coreServices.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-[#0C335A] text-white font-mono text-xs font-bold">
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-display font-bold text-sm text-[#07192D]">
                          {srv.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setCms({
                              ...cms,
                              coreServices: moveArrayItem(
                                cms.coreServices,
                                idx,
                                -1
                              ),
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cms.coreServices.length - 1}
                          onClick={() =>
                            setCms({
                              ...cms,
                              coreServices: moveArrayItem(
                                cms.coreServices,
                                idx,
                                1
                              ),
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cms.coreServices];
                            next[idx] = { ...srv, visible: !srv.visible };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          {srv.visible ? 'Published' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCms({
                              ...cms,
                              coreServices: cms.coreServices.filter(
                                (s) => s.id !== srv.id
                              ),
                            })
                          }
                          className="p-1.5 rounded border border-rose-200 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Service Title
                        </label>
                        <input
                          type="text"
                          value={srv.title}
                          onChange={(e) => {
                            const next = [...cms.coreServices];
                            next[idx] = { ...srv, title: e.target.value };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Category
                        </label>
                        <input
                          type="text"
                          value={srv.category}
                          onChange={(e) => {
                            const next = [...cms.coreServices];
                            next[idx] = { ...srv, category: e.target.value };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Subcategory
                        </label>
                        <input
                          type="text"
                          value={srv.subcategory}
                          onChange={(e) => {
                            const next = [...cms.coreServices];
                            next[idx] = { ...srv, subcategory: e.target.value };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Home Card Badge
                        </label>
                        <input
                          type="text"
                          value={srv.badge}
                          onChange={(e) => {
                            const next = [...cms.coreServices];
                            next[idx] = { ...srv, badge: e.target.value };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Link URL
                        </label>
                        <input
                          type="text"
                          value={srv.href}
                          onChange={(e) => {
                            const next = [...cms.coreServices];
                            next[idx] = { ...srv, href: e.target.value };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Button Label &amp; Icon
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={srv.ctaLabel}
                            onChange={(e) => {
                              const next = [...cms.coreServices];
                              next[idx] = { ...srv, ctaLabel: e.target.value };
                              setCms({ ...cms, coreServices: next });
                            }}
                            className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                          />
                          <select
                            value={srv.icon}
                            onChange={(e) => {
                              const next = [...cms.coreServices];
                              next[idx] = {
                                ...srv,
                                icon: e.target.value as CmsIconName,
                              };
                              setCms({ ...cms, coreServices: next });
                            }}
                            className="h-9 px-2 rounded-lg border border-slate-300 text-xs"
                          >
                            {ICON_CHOICES.map((ic) => (
                              <option key={ic} value={ic}>
                                {ic}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Summary
                        </label>
                        <textarea
                          rows={3}
                          value={srv.summary}
                          onChange={(e) => {
                            const next = [...cms.coreServices];
                            next[idx] = { ...srv, summary: e.target.value };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                        />
                        <label className="inline-flex items-center gap-2 text-xs font-medium mt-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={srv.showOnHome}
                            onChange={(e) => {
                              const next = [...cms.coreServices];
                              next[idx] = {
                                ...srv,
                                showOnHome: e.target.checked,
                              };
                              setCms({ ...cms, coreServices: next });
                            }}
                          />
                          <span>Show on Home Page Services Grid</span>
                        </label>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Highlights (One per line)
                        </label>
                        <textarea
                          rows={4}
                          value={arrayToLines(srv.points)}
                          onChange={(e) => {
                            const next = [...cms.coreServices];
                            next[idx] = {
                              ...srv,
                              points: linesToArray(e.target.value),
                            };
                            setCms({ ...cms, coreServices: next });
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Service Package Tiers */}
              <div className="space-y-3 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#07192D]">
                    Service Package Plans on /services ({cms.servicePackages.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPkg: CmsServicePackageTier = {
                        id: makeId('pkg'),
                        badge: 'Custom Package',
                        name: 'New Service Plan',
                        planType: '7-Day Free Trial · Custom Plan',
                        audience: 'Describe who this package is built for.',
                        includes: [
                          'Included item #1',
                          'Included item #2',
                          '7-day free trial onboarding',
                        ],
                        ctaLabel: 'Start 7-Day Free Trial',
                        ctaHref: '#book',
                        featured: false,
                        visible: true,
                      };
                      setCms({
                        ...cms,
                        servicePackages: [...cms.servicePackages, nextPkg],
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Package Plan</span>
                  </button>
                </div>

                {cms.servicePackages.map((pkg, idx) => (
                  <div
                    key={pkg.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#0C335A]">
                        Plan #{String(idx + 1).padStart(2, '0')} — {pkg.name}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setCms({
                              ...cms,
                              servicePackages: moveArrayItem(
                                cms.servicePackages,
                                idx,
                                -1
                              ),
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cms.servicePackages.length - 1}
                          onClick={() =>
                            setCms({
                              ...cms,
                              servicePackages: moveArrayItem(
                                cms.servicePackages,
                                idx,
                                1
                              ),
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cms.servicePackages];
                            next[idx] = { ...pkg, visible: !pkg.visible };
                            setCms({ ...cms, servicePackages: next });
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          {pkg.visible ? 'Published' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCms({
                              ...cms,
                              servicePackages: cms.servicePackages.filter(
                                (p) => p.id !== pkg.id
                              ),
                            })
                          }
                          className="p-1.5 rounded border border-rose-200 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={pkg.name}
                        placeholder="Plan Name"
                        onChange={(e) => {
                          const next = [...cms.servicePackages];
                          next[idx] = { ...pkg, name: e.target.value };
                          setCms({ ...cms, servicePackages: next });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={pkg.badge}
                        placeholder="Top Badge"
                        onChange={(e) => {
                          const next = [...cms.servicePackages];
                          next[idx] = { ...pkg, badge: e.target.value };
                          setCms({ ...cms, servicePackages: next });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={pkg.planType}
                        placeholder="Trial / Billing Note"
                        onChange={(e) => {
                          const next = [...cms.servicePackages];
                          next[idx] = { ...pkg, planType: e.target.value };
                          setCms({ ...cms, servicePackages: next });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={pkg.audience}
                          onChange={(e) => {
                            const next = [...cms.servicePackages];
                            next[idx] = { ...pkg, audience: e.target.value };
                            setCms({ ...cms, servicePackages: next });
                          }}
                          className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                        />
                        <div className="flex items-center gap-3">
                          <input
                            type="text"
                            value={pkg.ctaLabel}
                            onChange={(e) => {
                              const next = [...cms.servicePackages];
                              next[idx] = { ...pkg, ctaLabel: e.target.value };
                              setCms({ ...cms, servicePackages: next });
                            }}
                            className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                          />
                          <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                            <input
                              type="checkbox"
                              checked={pkg.featured}
                              onChange={(e) => {
                                const next = [...cms.servicePackages];
                                next[idx] = {
                                  ...pkg,
                                  featured: e.target.checked,
                                };
                                setCms({ ...cms, servicePackages: next });
                              }}
                            />
                            <span>Featured Highlight</span>
                          </label>
                        </div>
                      </div>
                      <textarea
                        rows={4}
                        value={arrayToLines(pkg.includes)}
                        onChange={(e) => {
                          const next = [...cms.servicePackages];
                          next[idx] = {
                            ...pkg,
                            includes: linesToArray(e.target.value),
                          };
                          setCms({ ...cms, servicePackages: next });
                        }}
                        placeholder="Included features (one per line)"
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 4: HOME PAGE BUILDER (/)                                    */}
          {/* =============================================================== */}
          {activeTab === 'home' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#07192D]">
                      Home Page Builder (/)
                    </h2>
                    <p className="text-xs text-slate-600">
                      Edit the Home Hero, right-side Ecosystem Tabs, Featured #1 Software card, and &quot;Why UWebBox&quot; pillars.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      await saveSettingsPatch(
                        {
                          heroEyebrow: settings.heroEyebrow,
                          heroHeadline: settings.heroHeadline,
                          heroSubheadline: settings.heroSubheadline,
                          heroPrimaryCta: settings.heroPrimaryCta,
                          heroSecondaryCta: settings.heroSecondaryCta,
                        },
                        'Hero text saved!'
                      );
                      await saveCmsPatch(
                        { home: cms.home },
                        'Home page sections, tabs, and pillars deployed live!'
                      );
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C335A] hover:bg-[#124476] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Deploying...' : 'Save Home Page'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Eyebrow
                    </label>
                    <input
                      type="text"
                      value={settings.heroEyebrow}
                      onChange={(e) =>
                        setSettings({ ...settings, heroEyebrow: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Primary CTA
                      </label>
                      <input
                        type="text"
                        value={settings.heroPrimaryCta}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            heroPrimaryCta: e.target.value,
                          })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Secondary CTA
                      </label>
                      <input
                        type="text"
                        value={settings.heroSecondaryCta}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            heroSecondaryCta: e.target.value,
                          })
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Headline
                    </label>
                    <input
                      type="text"
                      value={settings.heroHeadline}
                      onChange={(e) =>
                        setSettings({ ...settings, heroHeadline: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Subheadline
                    </label>
                    <textarea
                      rows={3}
                      value={settings.heroSubheadline}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          heroSubheadline: e.target.value,
                        })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hero Checkmark Bullets (One per line)
                    </label>
                    <textarea
                      rows={3}
                      value={arrayToLines(cms.home.heroTrustPoints)}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          home: {
                            ...cms.home,
                            heroTrustPoints: linesToArray(e.target.value),
                          },
                        })
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                {/* Featured #1 Software Card on Home */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#07192D]">
                      Featured #1 Software Spotlight Card on Home
                    </h3>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cms.home.featuredSoftwareVisible}
                        onChange={(e) =>
                          setCms({
                            ...cms,
                            home: {
                              ...cms.home,
                              featuredSoftwareVisible: e.target.checked,
                            },
                          })
                        }
                      />
                      <span>Visible on Home</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={cms.home.featuredSoftwareBadge}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          home: {
                            ...cms.home,
                            featuredSoftwareBadge: e.target.value,
                          },
                        })
                      }
                      placeholder="Badge"
                      className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      value={cms.home.featuredSoftwareTitle}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          home: {
                            ...cms.home,
                            featuredSoftwareTitle: e.target.value,
                          },
                        })
                      }
                      placeholder="Title"
                      className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cms.home.featuredSoftwareCta}
                        onChange={(e) =>
                          setCms({
                            ...cms,
                            home: {
                              ...cms.home,
                              featuredSoftwareCta: e.target.value,
                            },
                          })
                        }
                        placeholder="Button Text"
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={cms.home.featuredSoftwareHref}
                        onChange={(e) =>
                          setCms({
                            ...cms,
                            home: {
                              ...cms.home,
                              featuredSoftwareHref: e.target.value,
                            },
                          })
                        }
                        placeholder="/software"
                        className="w-28 h-9 px-2 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={cms.home.featuredSoftwareDescription}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        home: {
                          ...cms.home,
                          featuredSoftwareDescription: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* Hero Right-Side Tabs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#07192D]">
                    Hero Right-Side Ecosystem Tabs ({cms.home.heroTabs.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextTab: CmsHeroTab = {
                        id: makeId('tab'),
                        label: 'New Tab',
                        href: '/software',
                        headline: 'New Ecosystem Module',
                        description:
                          'Brief explanation shown when clicking this tab in the Hero.',
                        layers: [
                          { step: 'Step 1', detail: 'First highlight' },
                          { step: 'Step 2', detail: 'Second highlight' },
                          { step: 'Step 3', detail: 'Third highlight' },
                        ],
                        statusText: '7-day free trial available',
                        icon: 'sparkles',
                        visible: true,
                      };
                      setCms({
                        ...cms,
                        home: {
                          ...cms.home,
                          heroTabs: [...cms.home.heroTabs, nextTab],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Hero Tab</span>
                  </button>
                </div>

                {cms.home.heroTabs.map((tab, idx) => (
                  <div
                    key={tab.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#0C335A]">
                        Tab #{String(idx + 1).padStart(2, '0')} — {tab.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setCms({
                              ...cms,
                              home: {
                                ...cms.home,
                                heroTabs: moveArrayItem(
                                  cms.home.heroTabs,
                                  idx,
                                  -1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cms.home.heroTabs.length - 1}
                          onClick={() =>
                            setCms({
                              ...cms,
                              home: {
                                ...cms.home,
                                heroTabs: moveArrayItem(
                                  cms.home.heroTabs,
                                  idx,
                                  1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cms.home.heroTabs];
                            next[idx] = { ...tab, visible: !tab.visible };
                            setCms({
                              ...cms,
                              home: { ...cms.home, heroTabs: next },
                            });
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          {tab.visible ? 'Published' : 'Hidden'}
                        </button>
                        {cms.home.heroTabs.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCms({
                                ...cms,
                                home: {
                                  ...cms.home,
                                  heroTabs: cms.home.heroTabs.filter(
                                    (t) => t.id !== tab.id
                                  ),
                                },
                              })
                            }
                            className="p-1.5 rounded border border-rose-200 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                      <input
                        type="text"
                        value={tab.label}
                        placeholder="Tab Label"
                        onChange={(e) => {
                          const next = [...cms.home.heroTabs];
                          next[idx] = { ...tab, label: e.target.value };
                          setCms({
                            ...cms,
                            home: { ...cms.home, heroTabs: next },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={tab.headline}
                        placeholder="Card Headline"
                        onChange={(e) => {
                          const next = [...cms.home.heroTabs];
                          next[idx] = { ...tab, headline: e.target.value };
                          setCms({
                            ...cms,
                            home: { ...cms.home, heroTabs: next },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <input
                        type="text"
                        value={tab.href}
                        placeholder="/software"
                        onChange={(e) => {
                          const next = [...cms.home.heroTabs];
                          next[idx] = { ...tab, href: e.target.value };
                          setCms({
                            ...cms,
                            home: { ...cms.home, heroTabs: next },
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={tab.statusText}
                          placeholder="Footer status"
                          onChange={(e) => {
                            const next = [...cms.home.heroTabs];
                            next[idx] = { ...tab, statusText: e.target.value };
                            setCms({
                              ...cms,
                              home: { ...cms.home, heroTabs: next },
                            });
                          }}
                          className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                        />
                        <select
                          value={tab.icon}
                          onChange={(e) => {
                            const next = [...cms.home.heroTabs];
                            next[idx] = {
                              ...tab,
                              icon: e.target.value as CmsIconName,
                            };
                            setCms({
                              ...cms,
                              home: { ...cms.home, heroTabs: next },
                            });
                          }}
                          className="h-9 px-2 rounded-lg border border-slate-300 text-xs"
                        >
                          {ICON_CHOICES.map((ic) => (
                            <option key={ic} value={ic}>
                              {ic}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={tab.description}
                      onChange={(e) => {
                        const next = [...cms.home.heroTabs];
                        next[idx] = { ...tab, description: e.target.value };
                        setCms({
                          ...cms,
                          home: { ...cms.home, heroTabs: next },
                        });
                      }}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                ))}
              </div>

              {/* Why UWebBox Pillars */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-[#07192D]">
                    &quot;Why UWebBox&quot; Pillars ({cms.home.whyPillars.length}) — Add 5th, 6th, or Remove Any
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPillar: CmsWhyPillar = {
                        id: makeId('why'),
                        title: 'New Advantage Pillar',
                        detail:
                          'Explain why clients benefit from this UWebBox engineering advantage.',
                        icon: 'zap',
                        visible: true,
                      };
                      setCms({
                        ...cms,
                        home: {
                          ...cms.home,
                          whyPillars: [...cms.home.whyPillars, nextPillar],
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Pillar</span>
                  </button>
                </div>

                {cms.home.whyPillars.map((pillar, idx) => (
                  <div
                    key={pillar.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#0C335A]">
                        #{String(idx + 1).padStart(2, '0')} — {pillar.title}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setCms({
                              ...cms,
                              home: {
                                ...cms.home,
                                whyPillars: moveArrayItem(
                                  cms.home.whyPillars,
                                  idx,
                                  -1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === cms.home.whyPillars.length - 1}
                          onClick={() =>
                            setCms({
                              ...cms,
                              home: {
                                ...cms.home,
                                whyPillars: moveArrayItem(
                                  cms.home.whyPillars,
                                  idx,
                                  1
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-slate-200 disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...cms.home.whyPillars];
                            next[idx] = { ...pillar, visible: !pillar.visible };
                            setCms({
                              ...cms,
                              home: { ...cms.home, whyPillars: next },
                            });
                          }}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          {pillar.visible ? 'Published' : 'Hidden'}
                        </button>
                        {cms.home.whyPillars.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCms({
                                ...cms,
                                home: {
                                  ...cms.home,
                                  whyPillars: cms.home.whyPillars.filter(
                                    (p) => p.id !== pillar.id
                                  ),
                                },
                              })
                            }
                            className="p-1.5 rounded border border-rose-200 text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={pillar.title}
                        onChange={(e) => {
                          const next = [...cms.home.whyPillars];
                          next[idx] = { ...pillar, title: e.target.value };
                          setCms({
                            ...cms,
                            home: { ...cms.home, whyPillars: next },
                          });
                        }}
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                      />
                      <select
                        value={pillar.icon}
                        onChange={(e) => {
                          const next = [...cms.home.whyPillars];
                          next[idx] = {
                            ...pillar,
                            icon: e.target.value as CmsIconName,
                          };
                          setCms({
                            ...cms,
                            home: { ...cms.home, whyPillars: next },
                          });
                        }}
                        className="h-9 px-2 rounded-lg border border-slate-300 text-xs"
                      >
                        {ICON_CHOICES.map((ic) => (
                          <option key={ic} value={ic}>
                            {ic}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={pillar.detail}
                      onChange={(e) => {
                        const next = [...cms.home.whyPillars];
                        next[idx] = { ...pillar, detail: e.target.value };
                        setCms({
                          ...cms,
                          home: { ...cms.home, whyPillars: next },
                        });
                      }}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 5: ABOUT & CONTACT (Phones, Emails, Socials, About, Steps)  */}
          {/* =============================================================== */}
          {activeTab === 'about-contact' && (
            <div className="space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#07192D]">
                      Contact Details, Phone Numbers &amp; About Page
                    </h2>
                    <p className="text-xs text-slate-600">
                      Update emails, primary &amp; extra phone/WhatsApp numbers, location, social links, and About / Contact page content.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      await saveSettingsPatch(
                        {
                          brandName: settings.brandName,
                          legalBrandName: settings.legalBrandName,
                          tagline: settings.tagline,
                          supportEmail: settings.supportEmail,
                          secondaryEmail: settings.secondaryEmail,
                          phoneDisplay: settings.phoneDisplay,
                          locationLine: settings.locationLine,
                          openSource3dUrl: settings.openSource3dUrl,
                          socials: settings.socials,
                        },
                        'Contact & brand settings saved!'
                      );
                      await saveCmsPatch(
                        {
                          aboutPage: cms.aboutPage,
                          contactPage: cms.contactPage,
                        },
                        'About & Contact pages deployed live!'
                      );
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C335A] hover:bg-[#124476] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Deploying...' : 'Save About & Contact'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Primary Support Email
                    </label>
                    <input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          supportEmail: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Secondary Email
                    </label>
                    <input
                      type="email"
                      value={settings.secondaryEmail}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          secondaryEmail: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Primary Phone / WhatsApp Display
                    </label>
                    <input
                      type="text"
                      value={settings.phoneDisplay}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          phoneDisplay: e.target.value,
                        })
                      }
                      placeholder="+880 17XX-XXXXXX (WhatsApp & Call)"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Location Line
                    </label>
                    <input
                      type="text"
                      value={settings.locationLine}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          locationLine: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Additional Phone / WhatsApp Numbers (One per line — shown on /contact)
                    </label>
                    <textarea
                      rows={2}
                      value={arrayToLines(cms.contactPage.additionalPhones)}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          contactPage: {
                            ...cms.contactPage,
                            additionalPhones: linesToArray(e.target.value),
                          },
                        })
                      }
                      placeholder="+880 18XX-XXXXXX (Sales Desk)"
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                {/* Social Media Links */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-3 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Facebook Page URL
                    </label>
                    <input
                      type="url"
                      value={settings.socials.facebook}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socials: {
                            ...settings.socials,
                            facebook: e.target.value,
                          },
                        })
                      }
                      placeholder="https://facebook.com/..."
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      YouTube URL
                    </label>
                    <input
                      type="url"
                      value={settings.socials.youtube}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socials: {
                            ...settings.socials,
                            youtube: e.target.value,
                          },
                        })
                      }
                      placeholder="https://youtube.com/..."
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={settings.socials.instagram}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socials: {
                            ...settings.socials,
                            instagram: e.target.value,
                          },
                        })
                      }
                      placeholder="https://instagram.com/..."
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Telegram / WhatsApp Direct URL
                    </label>
                    <input
                      type="url"
                      value={settings.socials.telegram}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          socials: {
                            ...settings.socials,
                            telegram: e.target.value,
                          },
                        })
                      }
                      placeholder="https://wa.me/..."
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                {/* About Page Content */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="font-display text-base font-bold text-[#07192D]">
                    About Page (/about) Copy &amp; Principles
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={cms.aboutPage.eyebrow}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          aboutPage: {
                            ...cms.aboutPage,
                            eyebrow: e.target.value,
                          },
                        })
                      }
                      className="h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                    <input
                      type="text"
                      value={cms.aboutPage.headline}
                      onChange={(e) =>
                        setCms({
                          ...cms,
                          aboutPage: {
                            ...cms.aboutPage,
                            headline: e.target.value,
                          },
                        })
                      }
                      className="h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={cms.aboutPage.description}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        aboutPage: {
                          ...cms.aboutPage,
                          description: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-semibold text-slate-700">
                      About Page Principles ({cms.aboutPage.principles.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextPrin: CmsPrincipleItem = {
                          id: makeId('prin'),
                          title: 'New Company Principle',
                          detail: 'Describe how UWebBox operates.',
                          visible: true,
                        };
                        setCms({
                          ...cms,
                          aboutPage: {
                            ...cms.aboutPage,
                            principles: [
                              ...cms.aboutPage.principles,
                              nextPrin,
                            ],
                          },
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Principle</span>
                    </button>
                  </div>

                  {cms.aboutPage.principles.map((p, idx) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl border border-slate-200 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={p.title}
                          onChange={(e) => {
                            const next = [...cms.aboutPage.principles];
                            next[idx] = { ...p, title: e.target.value };
                            setCms({
                              ...cms,
                              aboutPage: { ...cms.aboutPage, principles: next },
                            });
                          }}
                          className="flex-1 h-8 px-2.5 rounded border border-slate-300 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setCms({
                              ...cms,
                              aboutPage: {
                                ...cms.aboutPage,
                                principles: cms.aboutPage.principles.filter(
                                  (item) => item.id !== p.id
                                ),
                              },
                            })
                          }
                          className="p-1.5 rounded border border-rose-200 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={p.detail}
                        onChange={(e) => {
                          const next = [...cms.aboutPage.principles];
                          next[idx] = { ...p, detail: e.target.value };
                          setCms({
                            ...cms,
                            aboutPage: { ...cms.aboutPage, principles: next },
                          });
                        }}
                        className="w-full p-2 rounded border border-slate-300 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 6: SEO & FACEBOOK META PIXEL                                */}
          {/* =============================================================== */}
          {activeTab === 'seo-pixel' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#07192D]">
                    Facebook Meta Pixel &amp; Google SEO Settings
                  </h2>
                  <p className="text-xs text-slate-600">
                    Paste your Facebook Pixel ID to track PageView, Lead, StartTrial &amp; Schedule events across all ad landing pages.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    const keywords = keywordsText
                      .split(',')
                      .map((k) => k.trim())
                      .filter(Boolean);
                    const alternateBrandNames = altNamesText
                      .split(',')
                      .map((n) => n.trim())
                      .filter(Boolean);
                    saveSettingsPatch(
                      {
                        metaPixelId: (settings.metaPixelId || '').trim(),
                        gaMeasurementId: (settings.gaMeasurementId || '').trim(),
                        seo: {
                          canonicalUrl: settings.seo.canonicalUrl,
                          metaTitle: settings.seo.metaTitle,
                          metaDescription: settings.seo.metaDescription,
                          keywords,
                          alternateBrandNames,
                        },
                      },
                      'Meta Pixel, Google Analytics 4 & SEO metadata deployed live!'
                    );
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0C335A] hover:bg-[#124476] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Pixel & SEO'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Facebook / Meta Pixel ID (Digits only, e.g. 123456789012345)
                  </label>
                  <input
                    type="text"
                    value={settings.metaPixelId || ''}
                    onChange={(e) =>
                      setSettings({ ...settings, metaPixelId: e.target.value })
                    }
                    placeholder="Leave blank until ready to run Facebook Ads"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Google Analytics 4 Measurement ID (e.g. G-XXXXXXXXXX)
                  </label>
                  <input
                    type="text"
                    value={settings.gaMeasurementId || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        gaMeasurementId: e.target.value,
                      })
                    }
                    placeholder="G-XXXXXXXXXX"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Primary Canonical Domain
                  </label>
                  <input
                    type="url"
                    value={settings.seo.canonicalUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo: { ...settings.seo, canonicalUrl: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Global Meta Title
                  </label>
                  <input
                    type="text"
                    value={settings.seo.metaTitle}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo: { ...settings.seo, metaTitle: e.target.value },
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Global Meta Description
                  </label>
                  <textarea
                    rows={3}
                    value={settings.seo.metaDescription}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        seo: {
                          ...settings.seo,
                          metaDescription: e.target.value,
                        },
                      })
                    }
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    SEO Keywords (Comma-separated)
                  </label>
                  <textarea
                    rows={3}
                    value={keywordsText}
                    onChange={(e) => setKeywordsText(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Brand Alternate Names (Comma-separated, JSON-LD)
                  </label>
                  <textarea
                    rows={3}
                    value={altNamesText}
                    onChange={(e) => setAltNamesText(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 7: 7-DAY FREE TRIAL & CONTACT LEADS                         */}
          {/* =============================================================== */}
          {activeTab === 'inquiries' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#07192D]">
                  7-Day Free Trial &amp; Consultation Requests ({inquiries.length})
                </h2>
                <p className="text-xs text-slate-600">
                  Send 7-day trial credentials to the client&apos;s Email and Phone / WhatsApp, then mark status as Scheduled.
                </p>
              </div>

              {inquiries.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">
                  No trial or consultation requests submitted yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="p-5 rounded-xl border border-slate-200 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display font-bold text-base text-[#07192D]">
                            {inq.name}{' '}
                            {inq.company && (
                              <span className="text-xs font-normal text-slate-500">
                                · {inq.company}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#0C335A] font-semibold">
                            {inq.serviceInterest}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">
                            Email: <span className="font-mono">{inq.email}</span> ·
                            Phone/WhatsApp:{' '}
                            <span className="font-mono font-semibold">
                              {inq.phone}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {(['new', 'reviewed', 'scheduled'] as const).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => updateInquiryStatus(inq.id, st)}
                                className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                                  inq.status === st
                                    ? 'bg-[#0C335A] text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {st}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg leading-relaxed">
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =============================================================== */}
          {/* TAB 8: SYSTEM & SECURITY STATUS                                 */}
          {/* =============================================================== */}
          {activeTab === 'system' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-[#07192D]">
                  Backend Storage &amp; Security Diagnostics
                </h2>
                <p className="text-xs text-slate-600">
                  Real-time environment health for your UWebBox deployment.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-slate-200 space-y-1">
                  <p className="text-slate-500">CMS Storage Engine</p>
                  <p className="font-bold text-sm text-[#07192D]">
                    {statusInfo?.storageMode === 'mongodb'
                      ? 'MongoDB Connected (Production Cloud)'
                      : 'Local Persistent JSON (.data/cms-store.json)'}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 space-y-1">
                  <p className="text-slate-500">Admin Console Visibility</p>
                  <p className="font-bold text-sm text-emerald-700">
                    Hidden from Frontend, Sitemap &amp; Robots.txt
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 space-y-1">
                  <p className="text-slate-500">JWT Signing Secret</p>
                  <p className="font-bold text-sm text-[#07192D]">
                    {statusInfo?.jwtSecretConfigured
                      ? 'Custom JWT_SECRET Active'
                      : 'Development Fallback Secret'}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 space-y-1">
                  <p className="text-slate-500">Transactional Email (SMTP)</p>
                  <p className="font-bold text-sm text-[#07192D]">
                    {statusInfo?.smtpConfigured
                      ? 'SMTP Configured'
                      : 'Inquiries Saved Directly in Admin Console'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
