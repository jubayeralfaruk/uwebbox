import Link from 'next/link';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import {
  formatDisplayBrandName,
  normalizeOptionalExternalUrl,
  type SiteSettings,
} from '@/lib/site-settings';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';

interface SiteFooterProps {
  settings: SiteSettings;
}

type SocialKey = 'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'telegram';

function SocialBrandIcon({ kind }: { kind: SocialKey }) {
  switch (kind) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        </svg>
      );
  }
}

export default function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const subdomainUrl = normalizeOptionalExternalUrl(settings.openSource3dUrl);
  const socialItems: Array<{ key: SocialKey; label: string; href: string }> = (
    [
      { key: 'facebook', label: 'Facebook', href: normalizeOptionalExternalUrl(settings.socials.facebook) },
      { key: 'instagram', label: 'Instagram', href: normalizeOptionalExternalUrl(settings.socials.instagram) },
      { key: 'linkedin', label: 'LinkedIn', href: normalizeOptionalExternalUrl(settings.socials.linkedin || '') },
      { key: 'youtube', label: 'YouTube', href: normalizeOptionalExternalUrl(settings.socials.youtube) },
      { key: 'telegram', label: 'Telegram', href: normalizeOptionalExternalUrl(settings.socials.telegram) },
    ] satisfies Array<{ key: SocialKey; label: string; href: string }>
  ).filter((item) => Boolean(item.href));

  return (
    <footer className="bg-[#070b14]/85 backdrop-blur-md text-[#94a3b8] border-t border-slate-400/15 light:bg-[#07192D] light:text-slate-300 light:border-[#195996]/30 light:backdrop-blur-none">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-400/15 light:border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link
              href="/"
              aria-label="UWebBox Home"
              className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] light:focus-visible:ring-sky-400 rounded-md"
            >
              <BrandLogo variant="dark" size="md" />
            </Link>

            <p className="text-sm text-[#94a3b8] light:text-slate-300/90 leading-relaxed max-w-sm tracking-[0.01em]">
              Software engineering, AI business automation, commerce
              intelligence, digital products, and open-source developer tools
              built on modular web architecture.
            </p>

            <div className="space-y-1.5 pt-2 text-sm">
              <a
                href={`mailto:${settings.supportEmail}`}
                className="inline-flex items-center gap-2 text-[#f8fafc] hover:text-[#38bdf8] light:text-sky-300 light:hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0 text-[#38bdf8] light:text-sky-300" />
                <span>{settings.supportEmail}</span>
              </a>
              <div>
                <a
                  href={`tel:+${(settings.phoneDisplay || '').replace(/[^\d]/g, '') || '8801953188271'}`}
                  className="inline-flex items-center gap-2 text-[#f8fafc] hover:text-[#38bdf8] light:text-sky-300 light:hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0 text-[#38bdf8] light:text-sky-300" />
                  <span>{settings.phoneDisplay}</span>
                </a>
              </div>
              <div className="text-xs text-[#94a3b8] light:text-slate-400">
                Alternate desk:{' '}
                <a
                  href={`mailto:${settings.secondaryEmail}`}
                  className="text-[#cbd5e1] hover:text-[#38bdf8] light:text-slate-300 light:hover:text-white underline underline-offset-4 decoration-slate-400/35 light:decoration-white/25 transition-colors"
                >
                  {settings.secondaryEmail}
                </a>
              </div>
            </div>
          </div>

          {/* Services */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display text-xs font-semibold text-white tracking-wide">
              Services
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/services"
                  className="hover:text-white transition-colors"
                >
                  All Services
                </Link>
              </li>
              <li>
                <Link
                  href="/services/software-engineering"
                  className="hover:text-white transition-colors"
                >
                  Next.js Websites (Pixel &amp; CAPI)
                </Link>
              </li>
              <li>
                <Link
                  href="/services/ai-automation"
                  className="hover:text-white transition-colors"
                >
                  Meta &amp; WhatsApp Automation
                </Link>
              </li>
              <li>
                <Link
                  href="/services/ai-calling"
                  className="hover:text-white transition-colors"
                >
                  AI Voice Calling
                </Link>
              </li>
              <li>
                <Link
                  href="/services/fraud-tracking"
                  className="hover:text-white transition-colors"
                >
                  Fraud Tracking &amp; Courier API
                </Link>
              </li>
            </ul>
          </div>

          {/* Software & Demos */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display text-xs font-semibold text-white tracking-wide">
              Software &amp; Demos
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/software"
                  className="hover:text-white transition-colors"
                >
                  Software Ecosystem Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="hover:text-white transition-colors"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/eye-chart"
                  className="hover:text-white transition-colors"
                >
                  Clinical Digital Eye Chart
                </Link>
              </li>
              <li>
                <Link
                  href="/software/3d-animation"
                  className="hover:text-white transition-colors"
                >
                  3D Animation Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/software/ar-vr-environment"
                  className="hover:text-white transition-colors"
                >
                  AR/VR Environment
                </Link>
              </li>
              {subdomainUrl && (
                <li>
                  <a
                    href={subdomainUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <span>3D Subdomain</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Company & Connect */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="font-display text-xs font-semibold text-white tracking-wide">
              Company
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about"
                  className="hover:text-white transition-colors"
                >
                  About UWebBox
                </Link>
              </li>
              <li>
                <Link
                  href="/developers"
                  className="hover:text-white transition-colors"
                >
                  Developers
                </Link>
              </li>
              <li>
                <Link
                  href="/portal"
                  className="hover:text-white transition-colors"
                >
                  Client Portal
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Start 7-Day Free Trial
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Official Social Links Row */}
        <div className="pt-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              © {year}{' '}
              {formatDisplayBrandName(
                settings.brandName,
                settings.legalBrandName
              )}
              . All rights reserved.
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <Link
              href="/privacy"
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>{settings.locationLine}</span>
            {socialItems.length > 0 && (
              <>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <div className="inline-flex items-center gap-2">
                  {socialItems.map((item) => (
                    <a
                      key={item.key}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`UWebBox on ${item.label}`}
                      title={item.label}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-400/20 bg-white/5 text-slate-300 hover:text-white hover:border-[#38bdf8]/50 hover:bg-[#38bdf8]/15 transition-colors"
                    >
                      <SocialBrandIcon kind={item.key} />
                    </a>
                  ))}
                </div>
              </>
            )}
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <ThemeToggle variant="footer" />
          </div>
        </div>
      </div>
    </footer>
  );
}
