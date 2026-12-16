import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Plus_Jakarta_Sans, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import { getSiteSettings } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  UWEBBOX_LOGO_PATH,
  buildSiteJsonLd,
  formatDisplayBrandName,
  normalizePrimaryCanonicalUrl,
  serializeSafeJsonLd,
} from '@/lib/site-settings';
import AmbientBackground from '@/components/AmbientBackground';
import FloatingContactWidget from '@/components/FloatingContactWidget';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import MetaPixel from '@/components/MetaPixel';
import RouteProgressBar from '@/components/RouteProgressBar';
import { ThemeProvider } from '@/components/ThemeProvider';
import { LanguageProvider } from '@/lib/i18n';
import MobilePortalQuickBar from '@/components/MobilePortalQuickBar';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = normalizePrimaryCanonicalUrl(
    process.env.APP_URL || settings.seo.canonicalUrl,
    PRIMARY_SITE_URL
  );
  const canonicalBase = normalizePrimaryCanonicalUrl(
    settings.seo.canonicalUrl,
    PRIMARY_SITE_URL
  );

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seo.metaTitle,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.seo.metaDescription,
    applicationName: formatDisplayBrandName(
      settings.brandName,
      settings.legalBrandName
    ),
    keywords: settings.seo.keywords,
    authors: [{ name: settings.brandName, url: canonicalBase }],
    creator: settings.brandName,
    publisher: formatDisplayBrandName(
      settings.brandName,
      settings.legalBrandName
    ),
    alternates: {
      canonical: canonicalBase,
    },
    icons: {
      icon: [
        {
          url: UWEBBOX_LOGO_PATH,
          type: 'image/png',
          sizes: '512x512',
        },
      ],
      shortcut: UWEBBOX_LOGO_PATH,
      apple: UWEBBOX_LOGO_PATH,
    },
    openGraph: {
      type: 'website',
      url: canonicalBase,
      siteName: `${settings.brandName} — Software Engineering & AI Ecosystem`,
      title: settings.seo.metaTitle,
      description: settings.seo.metaDescription,
      images: [
        {
          url: UWEBBOX_LOGO_PATH,
          width: 512,
          height: 512,
          alt: `${settings.brandName} Official Brand Emblem`,
        },
      ],
    },
    twitter: {
      card: 'summary',
      title: settings.seo.metaTitle,
      description: settings.seo.metaDescription,
      images: [UWEBBOX_LOGO_PATH],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const jsonLd = buildSiteJsonLd(settings);
  const safeDefaultTheme =
    settings.defaultTheme === 'dark' ||
    settings.defaultTheme === 'light' ||
    settings.defaultTheme === 'system'
      ? settings.defaultTheme
      : 'light';
  const ssrInitialTheme = safeDefaultTheme === 'dark' ? 'dark' : 'light';

  return (
    <html
      lang="en"
      data-theme={ssrInitialTheme}
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${dmSans.variable} ${ibmPlexMono.variable}${ssrInitialTheme === 'dark' ? ' dark' : ''} scroll-smooth`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=${JSON.stringify(
              safeDefaultTheme
            )};var m=document.cookie.match(/(?:^|;\\s*)uwebbox_theme=([^;]+)/);var raw=m?decodeURIComponent(m[1]):(localStorage.getItem('uwebbox_theme')||localStorage.getItem('uwebbox-theme')||d);if(raw!=='light'&&raw!=='dark'&&raw!=='system'){raw=d;}var r=raw==='system'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):raw;document.documentElement.classList.toggle('dark',r==='dark');document.documentElement.dataset.theme=r;document.documentElement.style.colorScheme=r;var lm=document.cookie.match(/(?:^|;\\s*)uwebbox_lang=([^;]+)/);var lg=lm?decodeURIComponent(lm[1]):(localStorage.getItem('uwebbox_lang')||localStorage.getItem('uwebbox-lang')||'en');document.documentElement.lang=(lg==='bn'?'bn':'en');}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeSafeJsonLd(jsonLd),
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#070b14] text-[#f8fafc] antialiased selection:bg-[#38bdf8]/30 selection:text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D] light:selection:bg-[#0C335A] light:selection:text-white"
      >
        <ThemeProvider defaultTheme={safeDefaultTheme}>
          <LanguageProvider>
            <Suspense fallback={null}>
              <RouteProgressBar />
              <MetaPixel pixelId={settings.metaPixelId} />
              <GoogleAnalytics measurementId={settings.gaMeasurementId} />
            </Suspense>
            <div className="light:hidden">
              <AmbientBackground />
            </div>
            <div className="relative z-10">{children}</div>
            <MobilePortalQuickBar />
            <FloatingContactWidget
              phoneDisplay={settings.phoneDisplay}
              supportEmail={settings.supportEmail}
            />
            <Analytics />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
