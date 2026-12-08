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

export default function SiteFooter({ settings }: SiteFooterProps) {
  const year = new Date().getFullYear();
  const subdomainUrl = normalizeOptionalExternalUrl(settings.openSource3dUrl);
  const socialItems = [
    { label: 'Facebook', href: normalizeOptionalExternalUrl(settings.socials.facebook) },
    { label: 'Instagram', href: normalizeOptionalExternalUrl(settings.socials.instagram) },
    { label: 'YouTube', href: normalizeOptionalExternalUrl(settings.socials.youtube) },
    { label: 'Telegram', href: normalizeOptionalExternalUrl(settings.socials.telegram) },
  ].filter((item) => Boolean(item.href));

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
                {socialItems.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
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
