import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import { getSiteSettings } from '@/lib/server/mongodb';
import {
  buildSiteJsonLd,
  sanitizeSiteUrl,
  serializeSafeJsonLd,
} from '@/lib/site-settings';
import AmbientBackground from '@/components/AmbientBackground';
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
  const baseUrl = sanitizeSiteUrl(
    process.env.APP_URL || settings.seo.canonicalUrl,
    'https://uwebboxx.com'
  );
  const canonicalBase = sanitizeSiteUrl(
    settings.seo.canonicalUrl,
    'https://uwebboxx.com'
  );

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seo.metaTitle,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.seo.metaDescription,
    applicationName: `${settings.brandName} (${settings.legalBrandName})`,
    keywords: settings.seo.keywords,
    authors: [{ name: settings.brandName, url: canonicalBase }],
    creator: settings.brandName,
    publisher: settings.legalBrandName,
    alternates: {
      canonical: canonicalBase,
    },
    icons: {
      icon: [
        {
          url: '/assets/aistudio/uwebbox_logo_bf0c87de.png',
          type: 'image/png',
          sizes: '512x512',
        },
      ],
      shortcut: '/assets/aistudio/uwebbox_logo_bf0c87de.png',
      apple: '/assets/aistudio/uwebbox_logo_bf0c87de.png',
    },
    openGraph: {
      type: 'website',
      url: canonicalBase,
      siteName: `${settings.brandName} — Software Engineering & AI Ecosystem`,
      title: settings.seo.metaTitle,
      description: settings.seo.metaDescription,
      images: [
        {
          url: '/assets/aistudio/uwebbox_logo_bf0c87de.png',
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
      images: ['/assets/aistudio/uwebbox_logo_bf0c87de.png'],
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

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${dmSans.variable} ${ibmPlexMono.variable} scroll-smooth`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeSafeJsonLd(jsonLd),
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-[#070b14] text-[#f8fafc] antialiased selection:bg-[#38bdf8]/30 selection:text-[#f8fafc]"
      >
        <AmbientBackground />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
