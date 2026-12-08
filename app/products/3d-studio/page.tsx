import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Code2, Globe } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  buildPageMetadata,
  normalizeOptionalExternalUrl,
  serializeSafeJsonLd,
} from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import VideoStudioTool from '@/components/VideoStudioTool';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/products/3d-studio',
  title: 'Open Source 3D Model & Scene Studio',
  description:
    'UWebBox Open Source 3D model and promotional scene studio. Free browser-based 3D camera orbit presets, 16:9 and 9:16 framing, PNG frame snapshot, and JSON scene export.',
});

export default async function ThreeDStudioPage() {
  const [allServices, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);
  const subdomainUrl = normalizeOptionalExternalUrl(settings.openSource3dUrl);
  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: settings.openSource3dLabel,
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Web Browser',
    url: `${PRIMARY_SITE_URL}/products/3d-studio`,
    description:
      'Browser-based 3D turntable and promotional scene studio supporting 16:9 and 9:16 presets, PNG frame snapshots, and JSON scene specification export.',
    publisher: { '@id': `${PRIMARY_SITE_URL}/#organization` },
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeSafeJsonLd(softwareJsonLd),
        }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-sky-200 light:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Digital Products</span>
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-4">
                <p className="text-xs font-medium text-[#38bdf8] light:text-sky-300 tracking-wide">
                  Division 04 & 05 · Open Source Community Project
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  {settings.openSource3dLabel}
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed">
                  An open-source browser-native 3D showcase and promotional scene
                  tool maintained by UWebBox—previewable directly below with
                  PNG frame and JSON scene export.
                </p>
              </div>

              {subdomainUrl && (
                <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2.5 shrink-0">
                  <a
                    href={subdomainUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm whitespace-nowrap"
                  >
                    <span>Open Dedicated Subdomain</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <span className="font-mono text-xs text-[#94a3b8] light:text-sky-200/80">
                    {subdomainUrl.replace(/^https?:\/\//, '')}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-slate-400/15 light:border-white/15 flex flex-wrap items-center gap-8 text-xs text-[#94a3b8] light:text-slate-200/85">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#38bdf8] light:text-sky-300" />
                <span>Open Source Community Access</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#38bdf8] light:text-sky-300" />
                <span>Zero-install browser rendering · PNG &amp; JSON export</span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <VideoStudioTool />
          </div>
        </section>

        <section
          id="inquiry"
          className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15 light:bg-white light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={allServices}
              settings={settings}
              defaultService="Developer Resources & Open Source"
              heading="Need a custom browser 3D pipeline or open-source collaboration?"
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
