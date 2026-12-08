'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';

const PRIMARY_NAV_LINKS = [
  { href: '/software', label: 'Software' },
  { href: '/services', label: 'Services' },
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const;

const MOBILE_SECONDARY_LINKS = [
  { href: '/services/software-engineering', label: 'Next.js Websites (Includes Pixel & CAPI)' },
  { href: '/services/ai-automation', label: 'Meta Comment & WhatsApp Automation' },
  { href: '/services/ai-calling', label: 'AI Voice Calling & Order Confirmation' },
  { href: '/services/fraud-tracking', label: 'Fraud Tracking & Courier API' },
  { href: '/eye-chart', label: 'Clinical Digital Eye Chart' },
  { href: '/software/3d-animation', label: '3D Animation Studio Demo' },
  { href: '/software/ar-vr-environment', label: 'AR/VR Environment (Coming Soon)' },
  { href: '/developers', label: 'Developers & Open Source' },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#070b14]/80 backdrop-blur-lg border-b border-slate-400/15 light:bg-white/95 light:backdrop-blur-md light:border-slate-200/90">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Supplied UWebBox Brand Logo (Preserved Exactly) */}
        <Link
          href="/"
          aria-label="UWebBox Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] light:focus-visible:ring-[#0C335A]"
        >
          <BrandLogo variant="auto" size="md" />
        </Link>

        {/* Zone 2: 5 Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94a3b8] light:text-slate-600"
        >
          {PRIMARY_NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  active
                    ? 'text-[#f8fafc] border-[#38bdf8] font-semibold light:text-[#0C335A] light:border-[#0C335A]'
                    : 'border-transparent hover:text-[#f8fafc] hover:border-slate-400/35 light:hover:text-[#0C335A] light:hover:border-slate-300'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/portal"
            className="hidden lg:inline-flex items-center justify-center px-3.5 py-2 text-xs font-medium text-[#cbd5e1] hover:text-[#f8fafc] light:text-slate-600 light:hover:text-[#0C335A] transition-colors whitespace-nowrap"
          >
            Client Portal
          </Link>
          <Link
            href="/contact"
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm rounded-xl light:rounded-lg uwb-btn-primary whitespace-nowrap shrink-0"
          >
            Start Free Trial
          </Link>

          <button
            type="button"
            aria-label={
              mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#f8fafc] hover:bg-slate-800/70 light:text-[#0C335A] light:hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden border-t border-slate-400/15 bg-[#070b14]/95 backdrop-blur-xl light:border-slate-200 light:bg-white light:backdrop-blur-none px-6 py-5 space-y-5 max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <nav aria-label="Mobile primary navigation" className="flex flex-col">
            {PRIMARY_NAV_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname?.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-2.5 text-base font-medium transition-colors ${
                    active
                      ? 'text-[#38bdf8] font-semibold light:text-[#0C335A]'
                      : 'text-[#cbd5e1] hover:text-[#f8fafc] light:text-slate-700 light:hover:text-[#0C335A]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-400/15 light:border-slate-200 space-y-2">
            <p className="text-xs font-medium text-[#94a3b8] light:text-slate-500">
              Divisions, Products & Pages
            </p>
            <nav
              aria-label="Mobile directory navigation"
              className="grid grid-cols-1 gap-1"
            >
              {MOBILE_SECONDARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-sm text-[#94a3b8] hover:text-[#38bdf8] light:text-slate-600 light:hover:text-[#0C335A] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-slate-400/15 light:border-slate-200 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#94a3b8] light:text-slate-600">
              Appearance
            </span>
            <ThemeToggle variant="mobile" />
          </div>

          <div className="pt-4 border-t border-slate-400/15 light:border-slate-200 grid grid-cols-2 gap-2.5">
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center px-4 py-3 text-sm rounded-xl light:rounded-lg uwb-btn-primary"
            >
              Start Free Trial
            </Link>
            <Link
              href="/portal"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center px-4 py-3 text-sm rounded-xl light:rounded-lg uwb-btn-secondary"
            >
              Client Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
