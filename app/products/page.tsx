import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  CalendarCheck,
  Eye,
  Globe,
  Sparkles,
} from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import { FUTURE_PRODUCT_RECORDS } from '@/lib/ecosystem-catalog';
import {
  buildPageMetadata,
  normalizeOptionalExternalUrl,
} from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/products',
  title: 'Software & Digital Products — Live Demos',
  description:
    'Explore UWebBox software platforms and live demos: Business & E-Commerce Website Ecosystem, Clinical Digital Eye Chart, 3D Animation Studio, and AR/VR Showrooms.',
});

function ProductIcon({ slug }: { slug: string }) {
  if (slug === 'software')
    return <Globe className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />;
  if (slug === 'eye-chart')
    return <Eye className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />;
  if (slug === '3d-animation')
    return <Box className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />;
  return <Sparkles className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />;
}

export default async function ProductsOverviewPage() {
  const settings = await getSiteSettings();
  const subdomainUrl = normalizeOptionalExternalUrl(settings.openSource3dUrl);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                Ready-to-Use Software Products · 7-Day Free Trial Available
              </p>
              <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] [text-wrap:balance]">
                Standalone software platforms and browser tools built by UWebBox.
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
                Unlike custom consulting services, these are ready-built UWebBox software products you can start on a 7-day free trial or test directly in your browser.
              </p>
            </div>

            <Link
              href="/contact"
              className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap w-fit shrink-0"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Start 7-Day Free Trial</span>
            </Link>
          </div>
        </section>

        <section className="py-14 lg:py-18">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            {FUTURE_PRODUCT_RECORDS.map((product, index) => {
              const isPrimarySoftware = index === 0;
              return (
                <article
                  key={product.id}
                  className={`uwb-surface rounded-2xl p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start ${
                    isPrimarySoftware
                      ? 'ring-1 ring-[#38bdf8]/40 light:ring-[#0C335A]/25'
                      : ''
                  }`}
                >
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#94a3b8] light:text-slate-500">
                      <ProductIcon slug={product.slug} />
                      <span className="font-semibold text-[#f8fafc] light:text-[#07192D]">
                        {product.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        {product.availability}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                      {product.name}
                    </h2>

                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {product.description}
                    </p>

                    <ul className="space-y-1.5 pt-2 text-sm text-slate-300 light:text-slate-700">
                      {product.features.map((feat) => (
                        <li key={feat} className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#38bdf8] light:text-[#0C335A]"
                          >
                            —
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-5 uwb-surface-inset rounded-xl p-6 space-y-4">
                    <dl className="divide-y divide-slate-400/15 light:divide-slate-200 text-xs">
                      <div className="py-2.5 first:pt-0 flex items-baseline justify-between gap-4">
                        <dt className="text-[#94a3b8] light:text-slate-500">Edition</dt>
                        <dd className="font-medium text-[#f8fafc] light:text-[#07192D] text-right">
                          {product.licenseType}
                        </dd>
                      </div>
                      <div className="py-2.5 flex items-baseline justify-between gap-4">
                        <dt className="text-[#94a3b8] light:text-slate-500">Deployment</dt>
                        <dd className="font-medium text-[#f8fafc] light:text-[#07192D] text-right">
                          {product.pricingModel}
                        </dd>
                      </div>
                      <div className="py-2.5 last:pb-0 flex items-baseline justify-between gap-4">
                        <dt className="text-[#94a3b8] light:text-slate-500">Platform</dt>
                        <dd className="font-medium text-[#f8fafc] light:text-[#07192D] text-right">
                          {product.platformCompatibility[0]}
                        </dd>
                      </div>
                    </dl>

                    <div className="pt-2 flex flex-wrap items-center gap-4">
                      <Link
                        href={product.productHref}
                        className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap"
                      >
                        <span>
                          {isPrimarySoftware
                            ? 'Open Software & Demos'
                            : product.status === 'planned'
                              ? 'Preview & Book Access'
                              : 'Open Live Product'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>

                      {product.slug === '3d-animation' && subdomainUrl && (
                        <a
                          href={subdomainUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] transition-colors"
                        >
                          <span>Dedicated Studio</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
