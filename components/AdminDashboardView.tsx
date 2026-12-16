'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogOut,
  MonitorPlay,
  Save,
  SlidersHorizontal,
} from 'lucide-react';
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from '@/lib/site-settings';
import {
  DEFAULT_CMS_CONTENT,
  type CmsContent,
} from '@/lib/cms-content';
import { setClientSession } from '@/lib/client-session';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'client';
}

interface AuthStatusInfo {
  needsAdminSetup: boolean;
  storageMode?: 'mongodb' | 'memory';
}

type WebBuildStatus = 'New' | 'Contacted' | 'In Progress' | 'Completed';
type IchartStatus = 'New' | 'Sent APK/Code' | 'Active' | 'Expired';

interface WebBuildLeadRecord {
  id: string;
  name: string;
  businessName: string;
  websiteType: string;
  phone: string;
  email: string;
  brief: string;
  status: WebBuildStatus;
  createdAt: string;
}

interface IchartLeadRecord {
  id: string;
  clinicName: string;
  contactName: string;
  phone: string;
  email: string;
  cityCountry: string;
  trialDuration: string;
  status: IchartStatus;
  createdAt: string;
}

type AdminTab = 'cms-pricing' | 'web-leads' | 'ichart-leads';

const WEB_STATUS_OPTIONS: WebBuildStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Completed',
];

const ICHART_STATUS_OPTIONS: IchartStatus[] = [
  'New',
  'Sent APK/Code',
  'Active',
  'Expired',
];

function badgeStyle(status: string): string {
  switch (status) {
    case 'New':
      return 'bg-sky-500/15 text-sky-300 border-sky-400/30 light:bg-sky-50 light:text-sky-700 light:border-sky-200';
    case 'Contacted':
    case 'Sent APK/Code':
      return 'bg-amber-500/15 text-amber-300 border-amber-400/30 light:bg-amber-50 light:text-amber-700 light:border-amber-200';
    case 'In Progress':
    case 'Active':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30 light:bg-emerald-50 light:text-emerald-700 light:border-emerald-200';
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-400/30 light:bg-slate-100 light:text-slate-600 light:border-slate-300';
  }
}

export default function AdminDashboardView() {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusInfo>({
    needsAdminSetup: false,
  });

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [setupName, setSetupName] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('cms-pricing');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [cms, setCms] = useState<CmsContent>(DEFAULT_CMS_CONTENT);
  const [webLeads, setWebLeads] = useState<WebBuildLeadRecord[]>([]);
  const [ichartLeads, setIchartLeads] = useState<IchartLeadRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.needsAdminSetup === 'boolean') {
          setAuthStatus(d);
        }
      })
      .catch(() => {});
  }, []);

  async function loadAdminData(token: string) {
    const headers = { Authorization: `Bearer ${token}` };
    const [sRes, cRes, wRes, iRes] = await Promise.all([
      fetch('/api/site-settings'),
      fetch('/api/cms'),
      fetch('/api/leads/web-build', { headers }),
      fetch('/api/leads/ichart', { headers }),
    ]);

    if (sRes.ok) {
      const sd = await sRes.json();
      if (sd.settings) setSettings(sd.settings);
    }
    if (cRes.ok) {
      const cd = await cRes.json();
      if (cd.cms) setCms(cd.cms);
    }
    if (wRes.ok) {
      const wd = await wRes.json();
      if (Array.isArray(wd.leads)) setWebLeads(wd.leads);
    }
    if (iRes.ok) {
      const id = await iRes.json();
      if (Array.isArray(id.leads)) setIchartLeads(id.leads);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = authStatus.needsAdminSetup
        ? '/api/auth/admin-setup'
        : '/api/auth/login';
      const payload = authStatus.needsAdminSetup
        ? { name: setupName, email: loginEmail, password: loginPassword }
        : { email: loginEmail, password: loginPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token || data.user?.role !== 'admin') {
        setAuthError(data.error || 'Admin credentials required.');
        return;
      }

      setAuthToken(data.token);
      setAdminUser(data.user);
      setClientSession({ token: data.token, user: data.user });
      await loadAdminData(data.token);
    } catch {
      setAuthError('Network error during login.');
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    setAuthToken(null);
    setAdminUser(null);
    setClientSession(null);
  }

  async function handleSaveCmsAndSettings(e: FormEvent) {
    e.preventDefault();
    if (!authToken) return;
    setSaving(true);
    setSaveNotice(null);
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      };
      const [sRes, cRes] = await Promise.all([
        fetch('/api/site-settings', {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            heroHeadline: settings.heroHeadline,
            heroSubheadline: settings.heroSubheadline,
            defaultTheme: settings.defaultTheme,
            supportEmail: settings.supportEmail,
            phoneDisplay: settings.phoneDisplay,
            locationLine: settings.locationLine,
            metaPixelId: settings.metaPixelId,
            gaMeasurementId: settings.gaMeasurementId,
          }),
        }),
        fetch('/api/cms', {
          method: 'PATCH',
          headers,
          body: JSON.stringify({
            servicePackages: cms.servicePackages,
          }),
        }),
      ]);

      if (sRes.ok && cRes.ok) {
        setSaveNotice('Saved site copy, pricing, and contact details.');
      } else {
        setSaveNotice('Failed to save some changes.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function updateWebStatus(id: string, status: WebBuildStatus) {
    if (!authToken) return;
    const res = await fetch(`/api/leads/web-build/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setWebLeads((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    }
  }

  async function updateIchartStatus(id: string, status: IchartStatus) {
    if (!authToken) return;
    const res = await fetch(`/api/leads/ichart/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setIchartLeads((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    }
  }

  if (!authToken || !adminUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md uwb-surface rounded-2xl p-7 space-y-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
              <Lock className="w-4 h-4" />
              <span>UWebBox Admin Console</span>
            </div>
            <Link
              href="/"
              className="text-xs text-[#94a3b8] hover:text-white light:text-slate-500 light:hover:text-[#0C335A]"
            >
              ← Site
            </Link>
          </div>

          <h1 className="font-display text-2xl font-bold">
            {authStatus.needsAdminSetup ? 'Initialize Admin' : 'Admin Sign In'}
          </h1>

          {authError && (
            <div className="p-3 rounded-xl border border-red-400/30 bg-red-500/10 text-xs text-red-300 light:bg-red-50 light:text-red-700">
              {authError}
            </div>
          )}

          {authStatus.needsAdminSetup && (
            <div>
              <label className="block text-xs font-medium mb-1.5">Name</label>
              <input
                type="text"
                required
                value={setupName}
                onChange={(e) => setSetupName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1.5">Admin Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="admin@uwebbox.com"
              className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">Passcode</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full h-11 pl-3.5 pr-10 rounded-xl uwb-input text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full h-11 rounded-xl uwb-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {authLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-400/15 bg-[#070b14]/90 backdrop-blur-lg light:bg-white light:border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-base">
              UWebBox Admin
            </span>
            <span className="hidden sm:inline-block text-xs text-[#94a3b8] light:text-slate-500">
              {adminUser.email}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="https://app.uwebbox.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl uwb-btn-primary text-xs font-semibold"
            >
              <span>Open SaaS Super-Admin</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-400/25 light:border-slate-300 text-xs font-semibold text-[#cbd5e1] light:text-slate-700 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 py-8 space-y-6">
        {/* 3 Clean Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-400/15 light:border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab('cms-pricing')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'cms-pricing'
                ? 'uwb-btn-primary'
                : 'border border-slate-400/20 text-[#94a3b8] light:border-slate-300 light:text-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>CMS &amp; Pricing Editor</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('web-leads')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'web-leads'
                ? 'uwb-btn-primary'
                : 'border border-slate-400/20 text-[#94a3b8] light:border-slate-300 light:text-slate-700'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Website Build Requests ({webLeads.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ichart-leads')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'ichart-leads'
                ? 'uwb-btn-primary'
                : 'border border-slate-400/20 text-[#94a3b8] light:border-slate-300 light:text-slate-700'
            }`}
          >
            <MonitorPlay className="w-4 h-4" />
            <span>iChart Trial Requests ({ichartLeads.length})</span>
          </button>
        </div>

        {/* TAB 1: CMS & PRICING EDITOR */}
        {activeTab === 'cms-pricing' && (
          <form
            onSubmit={handleSaveCmsAndSettings}
            className="uwb-surface rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold">
                  Site Copy, Pricing &amp; Contact Details
                </h2>
                <p className="text-xs text-[#94a3b8] light:text-slate-600">
                  Update public hero messaging, contact info, analytics IDs, and package pricing.
                </p>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="uwb-btn-primary inline-flex items-center gap-2 h-10 px-5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>

            {saveNotice && (
              <div className="flex items-center gap-2 p-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 text-xs text-emerald-300 light:bg-emerald-50 light:text-emerald-800">
                <CheckCircle2 className="w-4 h-4" />
                <span>{saveNotice}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={settings.heroHeadline}
                  onChange={(e) =>
                    setSettings({ ...settings, heroHeadline: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Location Line
                </label>
                <input
                  type="text"
                  value={settings.locationLine}
                  onChange={(e) =>
                    setSettings({ ...settings, locationLine: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Hero Subheadline
              </label>
              <textarea
                rows={2}
                value={settings.heroSubheadline}
                onChange={(e) =>
                  setSettings({ ...settings, heroSubheadline: e.target.value })
                }
                className="w-full p-3.5 rounded-xl uwb-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Support Email
                </label>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, supportEmail: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Phone / WhatsApp Display
                </label>
                <input
                  type="text"
                  value={settings.phoneDisplay}
                  onChange={(e) =>
                    setSettings({ ...settings, phoneDisplay: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  Meta Pixel ID
                </label>
                <input
                  type="text"
                  value={settings.metaPixelId || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, metaPixelId: e.target.value })
                  }
                  placeholder="Optional"
                  className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">
                  GA4 Measurement ID
                </label>
                <input
                  type="text"
                  value={settings.gaMeasurementId || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, gaMeasurementId: e.target.value })
                  }
                  placeholder="G-XXXXXXXXXX"
                  className="w-full h-11 px-3.5 rounded-xl uwb-input text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Default Theme (New Visitors Across uwebbox.com &amp; app.uwebbox.com)
              </label>
              <select
                value={settings.defaultTheme || 'light'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultTheme: e.target.value as 'light' | 'dark' | 'system',
                  })
                }
                className="w-full md:w-72 h-11 px-3.5 rounded-xl uwb-input text-sm"
              >
                <option value="light">Light (Default)</option>
                <option value="dark">Dark</option>
                <option value="system">System Preference</option>
              </select>
            </div>

            {cms.servicePackages.length > 0 && (
              <div className="pt-4 border-t border-slate-400/15 light:border-slate-200 space-y-3">
                <h3 className="font-display text-sm font-bold">
                  Package Pricing Notes
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cms.servicePackages.map((pkg, idx) => (
                    <div
                      key={pkg.id}
                      className="p-4 rounded-xl border border-slate-400/15 light:border-slate-200 space-y-2"
                    >
                      <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        {pkg.name}
                      </p>
                      <input
                        type="text"
                        value={pkg.planType}
                        onChange={(e) => {
                          const next = [...cms.servicePackages];
                          next[idx] = { ...pkg, planType: e.target.value };
                          setCms({ ...cms, servicePackages: next });
                        }}
                        className="w-full h-10 px-3 rounded-lg uwb-input text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}

        {/* TAB 2: WEBSITE BUILD REQUESTS */}
        {activeTab === 'web-leads' && (
          <div className="uwb-surface rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-400/15 light:border-slate-200">
              <h2 className="font-display text-xl font-bold">
                Website Build Requests
              </h2>
            </div>
            {webLeads.length === 0 ? (
              <p className="p-8 text-sm text-[#94a3b8] light:text-slate-500">
                No website build requests yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-400/15 light:border-slate-200 text-[#94a3b8] light:text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Client &amp; Business</th>
                      <th className="py-3 px-4 font-semibold">Type</th>
                      <th className="py-3 px-4 font-semibold">Contact</th>
                      <th className="py-3 px-4 font-semibold">Brief</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400/10 light:divide-slate-200">
                    {webLeads.map((lead) => (
                      <tr key={lead.id}>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold">{lead.name}</div>
                          <div className="text-xs text-[#94a3b8] light:text-slate-500">
                            {lead.businessName}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {lead.websiteType}
                        </td>
                        <td className="py-3.5 px-4">
                          <div>{lead.phone}</div>
                          <div className="text-xs text-[#94a3b8] light:text-slate-500">
                            {lead.email}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="text-xs text-[#cbd5e1] light:text-slate-600 line-clamp-2">
                            {lead.brief}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`Status for ${lead.businessName}`}
                            value={lead.status}
                            onChange={(e) =>
                              updateWebStatus(
                                lead.id,
                                e.target.value as WebBuildStatus
                              )
                            }
                            className={`h-8 px-2.5 rounded-full border text-xs font-semibold cursor-pointer ${badgeStyle(
                              lead.status
                            )}`}
                          >
                            {WEB_STATUS_OPTIONS.map((opt) => (
                              <option
                                key={opt}
                                value={opt}
                                className="bg-[#0f172a] text-white light:bg-white light:text-slate-900"
                              >
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: iCHART TRIAL REQUESTS */}
        {activeTab === 'ichart-leads' && (
          <div className="uwb-surface rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-400/15 light:border-slate-200">
              <h2 className="font-display text-xl font-bold">
                iChart Trial Requests
              </h2>
            </div>
            {ichartLeads.length === 0 ? (
              <p className="p-8 text-sm text-[#94a3b8] light:text-slate-500">
                No iChart trial requests yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-400/15 light:border-slate-200 text-[#94a3b8] light:text-slate-600">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Clinic / Hospital</th>
                      <th className="py-3 px-4 font-semibold">Contact</th>
                      <th className="py-3 px-4 font-semibold">Location</th>
                      <th className="py-3 px-4 font-semibold">Duration</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400/10 light:divide-slate-200">
                    {ichartLeads.map((lead) => (
                      <tr key={lead.id}>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold">{lead.clinicName}</div>
                          <div className="text-xs text-[#94a3b8] light:text-slate-500">
                            {lead.contactName}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div>{lead.phone}</div>
                          <div className="text-xs text-[#94a3b8] light:text-slate-500">
                            {lead.email}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {lead.cityCountry}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {lead.trialDuration}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`Status for ${lead.clinicName}`}
                            value={lead.status}
                            onChange={(e) =>
                              updateIchartStatus(
                                lead.id,
                                e.target.value as IchartStatus
                              )
                            }
                            className={`h-8 px-2.5 rounded-full border text-xs font-semibold cursor-pointer ${badgeStyle(
                              lead.status
                            )}`}
                          >
                            {ICHART_STATUS_OPTIONS.map((opt) => (
                              <option
                                key={opt}
                                value={opt}
                                className="bg-[#0f172a] text-white light:bg-white light:text-slate-900"
                              >
                                {opt}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
