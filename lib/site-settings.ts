import type { Metadata } from 'next';
import { z } from 'zod';

export const PRIMARY_SITE_URL = 'https://uwebbox.com';
export const PRIMARY_SUPPORT_EMAIL = 'support@uwebbox.com';
export const ALTERNATE_CONTACT_EMAIL = 'uwebboxx@gmail.com';
export const PRIMARY_PHONE_DISPLAY = '+880 1953-188271';
export const PRIMARY_WHATSAPP_DIGITS = '8801953188271';
export const UWEBBOX_LOGO_PATH = '/assets/aistudio/uwebbox_logo_bf0c87de.png';

const LEGACY_UNCONFIGURED_DOMAINS = new Set([
  'uwebboxx.com',
  'www.uwebboxx.com',
  '3d.uwebboxx.com',
]);

export interface SiteOutcome {
  metric: string;
  timeframe: string;
  title: string;
  summary: string;
}

export type DefaultThemeSetting = 'light' | 'dark' | 'system';

export interface SiteSettings {
  brandName: string;
  legalBrandName: string;
  tagline: string;
  defaultTheme: DefaultThemeSetting;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  supportEmail: string;
  secondaryEmail: string;
  phoneDisplay: string;
  locationLine: string;
  openSource3dUrl: string;
  openSource3dLabel: string;
  metaPixelId?: string;
  gaMeasurementId?: string;
  socials: {
    facebook: string;
    instagram: string;
    linkedin?: string;
    youtube: string;
    telegram: string;
  };
  seo: {
    canonicalUrl: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    alternateBrandNames: string[];
  };
  outcomes: SiteOutcome[];
  updatedAt: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'UWebBox',
  legalBrandName: 'UWebBox',
  tagline: 'Software Engineering, AI Business Automation & Digital Products',
  defaultTheme: 'light',
  heroEyebrow: 'UWebBox · Modern Software, Websites & Business Automation',
  heroHeadline: 'High-speed Next.js websites, AI automation, and business software.',
  heroSubheadline:
    'We build conversion-ready websites with built-in tracking & courier integration, automate Facebook comments, Messenger, WhatsApp & voice calls, and deliver specialized digital software.',
  heroPrimaryCta: 'Start Free Forever (BYOK)',
  heroSecondaryCta: 'Explore Software',
  supportEmail: PRIMARY_SUPPORT_EMAIL,
  secondaryEmail: ALTERNATE_CONTACT_EMAIL,
  phoneDisplay: PRIMARY_PHONE_DISPLAY,
  locationLine: 'Dhaka, Bangladesh · Serving Worldwide',
  openSource3dUrl: '',
  openSource3dLabel: '3D Animation & Showcase Studio',
  metaPixelId: '',
  gaMeasurementId: '',
  socials: {
    facebook: 'https://www.facebook.com/uwebbox',
    instagram: 'https://www.instagram.com/uwebbox',
    linkedin: 'https://www.linkedin.com/company/uwebbox',
    youtube: 'https://www.youtube.com/@UWebBox',
    telegram: '',
  },
  seo: {
    canonicalUrl: PRIMARY_SITE_URL,
    metaTitle: 'UWebBox — Software Engineering, AI Automation & Digital Products',
    metaDescription:
      'UWebBox (WebBox / ওয়েব বক্স) is a software engineering and technology company building full-stack web platforms, AI business automation, commerce intelligence tools, digital products, and open-source software.',
    keywords: [
      'UWebBox',
      'WebBox',
      'Web Box',
      'WebBox IT',
      'Web Box Software Company',
      'U Web Box',
      'ওয়েব বক্স',
      'ইউ ওয়েব বক্স',
      'Software engineering company',
      'Next.js web development',
      'AI business automation',
      'Commerce intelligence demo',
      'Digital Eye Chart software',
      'Open source 3D studio',
    ],
    alternateBrandNames: [
      'UWebBox',
      'Web Box',
      'WebBox',
      'U Web Box',
      'Web Box IT',
      'Web Box Software',
      'ওয়েব বক্স',
      'ইউ ওয়েব বক্স',
    ],
  },
  outcomes: [
    {
      metric: '05 Divisions',
      timeframe: 'Modular company architecture',
      title: 'Unified Software, Automation & Product Ecosystem',
      summary:
        'AI & Business Automation, Software & Web Engineering, Commerce Intelligence, Digital Products, and Developer Resources structured under one consistent technical foundation.',
    },
    {
      metric: 'Provider-Agnostic',
      timeframe: 'Zero forced vendor lock-in',
      title: 'Clean Boundaries for Future AI & Logistics APIs',
      summary:
        'External AI models and courier APIs sit behind explicit server-side interfaces—keeping demos strictly isolated from live merchant or paid provider credentials.',
    },
    {
      metric: 'Server-Verified',
      timeframe: 'Hardened Next.js & TypeScript core',
      title: 'Security, Accessibility & CMS-Ready Foundations',
      summary:
        'Typed schemas, role-separated client and admin portals, semantic HTML, and modular content structures ready for incremental commercial expansion.',
    },
  ],
  updatedAt: '2026-12-07T00:00:00.000Z',
};

/**
 * Validates that a dynamic URL strictly uses http: or https: and blocks
 * javascript:, data:, or vbscript: payloads.
 */
export function sanitizeSiteUrl(
  rawUrl: string,
  fallback = PRIMARY_SITE_URL
): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return fallback;
    }
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return fallback;
  }
}

/**
 * Normalizes legacy uwebboxx.com defaults to the confirmed primary domain.
 */
export function normalizePrimaryCanonicalUrl(
  rawUrl?: string,
  fallback = PRIMARY_SITE_URL
): string {
  const sanitized = sanitizeSiteUrl(rawUrl ?? '', fallback);
  if (!sanitized) return fallback;
  try {
    const parsed = new URL(sanitized);
    if (LEGACY_UNCONFIGURED_DOMAINS.has(parsed.hostname.toLowerCase())) {
      return fallback;
    }
    return sanitized;
  } catch {
    return fallback;
  }
}

/**
 * Normalizes optional external URLs (such as social links or unconfigured subdomains),
 * stripping legacy unverified uwebboxx.com defaults while preserving valid custom URLs.
 */
export function normalizeOptionalExternalUrl(rawUrl?: string): string {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) return '';
  const sanitized = sanitizeSiteUrl(trimmed, '');
  if (!sanitized) return '';
  try {
    const parsed = new URL(sanitized);
    if (LEGACY_UNCONFIGURED_DOMAINS.has(parsed.hostname.toLowerCase())) {
      return '';
    }
    if (
      parsed.hostname.toLowerCase().includes('facebook.com') &&
      parsed.pathname.toLowerCase() === '/uwebboxx'
    ) {
      return '';
    }
    if (
      parsed.hostname.toLowerCase().includes('instagram.com') &&
      parsed.pathname.toLowerCase() === '/uwebboxx'
    ) {
      return '';
    }
    if (
      parsed.hostname.toLowerCase().includes('youtube.com') &&
      parsed.pathname.toLowerCase() === '/@uwebboxx'
    ) {
      return '';
    }
    if (
      parsed.hostname.toLowerCase() === 't.me' &&
      parsed.pathname.toLowerCase() === '/uwebboxx'
    ) {
      return '';
    }
    return sanitized;
  } catch {
    return '';
  }
}

export function normalizePrimarySupportEmail(rawEmail?: string): string {
  const trimmed = (rawEmail ?? '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'support@uwebboxx.com') {
    return PRIMARY_SUPPORT_EMAIL;
  }
  return trimmed;
}

export function buildCanonicalUrl(
  path = '/',
  baseUrl = PRIMARY_SITE_URL
): string {
  const origin = normalizePrimaryCanonicalUrl(baseUrl, PRIMARY_SITE_URL);
  if (!path || path === '/') return origin;
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

export function buildPageMetadata(params: {
  path: string;
  title: string;
  description: string;
  noIndex?: boolean;
}): Metadata {
  const canonical = buildCanonicalUrl(params.path);
  const logoUrl = `${PRIMARY_SITE_URL}${UWEBBOX_LOGO_PATH}`;
  const fullTitle = `${params.title} | UWebBox`;

  return {
    title: params.title,
    description: params.description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: 'UWebBox',
      title: fullTitle,
      description: params.description,
      images: [
        {
          url: logoUrl,
          width: 512,
          height: 512,
          alt: 'UWebBox Official Brand Emblem',
        },
      ],
    },
    twitter: {
      card: 'summary',
      title: fullTitle,
      description: params.description,
      images: [logoUrl],
    },
    ...(params.noIndex
      ? {
          robots: {
            index: false,
            follow: true,
            googleBot: {
              index: false,
              follow: true,
            },
          },
        }
      : {}),
  };
}

const safeHttpUrlSchema = z
  .string()
  .trim()
  .min(8, 'Please enter a valid URL starting with https://')
  .max(240)
  .refine(
    (val) => {
      try {
        const u = new URL(val);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'URL must start with https:// or http://' }
  );

const optionalHttpUrlSchema = z.union([z.literal(''), safeHttpUrlSchema]);

export const SiteSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(50).optional(),
  legalBrandName: z.string().trim().min(2).max(60).optional(),
  tagline: z.string().trim().min(6).max(140).optional(),
  defaultTheme: z.enum(['light', 'dark', 'system']).optional(),
  heroEyebrow: z.string().trim().min(4).max(120).optional(),
  heroHeadline: z.string().trim().min(10).max(160).optional(),
  heroSubheadline: z.string().trim().min(20).max(420).optional(),
  heroPrimaryCta: z.string().trim().min(2).max(40).optional(),
  heroSecondaryCta: z.string().trim().min(2).max(40).optional(),
  supportEmail: z.string().trim().email().max(140).optional(),
  secondaryEmail: z.string().trim().email().max(140).optional(),
  phoneDisplay: z.string().trim().min(4).max(120).optional(),
  locationLine: z.string().trim().min(3).max(120).optional(),
  openSource3dUrl: optionalHttpUrlSchema.optional(),
  openSource3dLabel: z.string().trim().min(3).max(80).optional(),
  metaPixelId: z.string().trim().regex(/^(\d{6,25})?$/).optional(),
  gaMeasurementId: z.string().trim().regex(/^(G-[A-Z0-9]{4,20})?$/i).optional(),
  socials: z
    .object({
      facebook: optionalHttpUrlSchema,
      instagram: optionalHttpUrlSchema,
      linkedin: optionalHttpUrlSchema.optional().default(''),
      youtube: optionalHttpUrlSchema,
      telegram: optionalHttpUrlSchema,
    })
    .optional(),
  seo: z
    .object({
      canonicalUrl: safeHttpUrlSchema,
      metaTitle: z.string().trim().min(12).max(120),
      metaDescription: z.string().trim().min(40).max(320),
      keywords: z.array(z.string().trim().min(2).max(60)).min(2).max(24),
      alternateBrandNames: z.array(z.string().trim().min(2).max(60)).min(1).max(16),
    })
    .optional(),
});

export type SiteSettingsUpdateInput = z.infer<typeof SiteSettingsUpdateSchema>;

/**
 * Generates Schema.org Organization + WebSite JSON-LD Graph for UWebBox.
 * Excludes FAQPage from global layout so FAQ schema is only emitted where visible FAQs exist.
 */
export function buildSiteJsonLd(settings: SiteSettings) {
  const baseUrl = normalizePrimaryCanonicalUrl(
    settings.seo.canonicalUrl,
    PRIMARY_SITE_URL
  );
  const logoUrl = `${baseUrl}${UWEBBOX_LOGO_PATH}`;
  const supportEmail = normalizePrimarySupportEmail(settings.supportEmail);
  const sameAs = [
    settings.socials.facebook,
    settings.socials.instagram,
    settings.socials.linkedin || '',
    settings.socials.youtube,
    settings.socials.telegram,
  ]
    .map((url) => normalizeOptionalExternalUrl(url))
    .filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${baseUrl}/#organization`,
        name: settings.brandName,
        legalName: settings.legalBrandName,
        alternateName: settings.seo.alternateBrandNames,
        url: baseUrl,
        description: settings.seo.metaDescription,
        email: supportEmail,
        logo: {
          '@type': 'ImageObject',
          '@id': `${baseUrl}/#logo`,
          url: logoUrl,
          contentUrl: logoUrl,
          width: 512,
          height: 512,
          caption: `${settings.brandName} Official Logo`,
        },
        image: logoUrl,
        ...(sameAs.length > 0 ? { sameAs } : {}),
        knowsAbout: [
          'Software Engineering',
          'Next.js and React Web Development',
          'AI & Business Automation',
          'Commerce Intelligence',
          'Clinical Digital Eye Chart Optometry Software',
          'Open Source 3D Studio Tools',
        ],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: supportEmail,
            availableLanguage: ['English', 'Bengali'],
          },
          ...(settings.secondaryEmail
            ? [
                {
                  '@type': 'ContactPoint',
                  contactType: 'customer support',
                  email: settings.secondaryEmail,
                  availableLanguage: ['English', 'Bengali'],
                },
              ]
            : []),
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: `${settings.brandName} — Software Engineering & AI Ecosystem`,
        alternateName: settings.seo.alternateBrandNames,
        publisher: { '@id': `${baseUrl}/#organization` },
        inLanguage: 'en',
      },
    ],
  };
}

export function formatDisplayBrandName(
  brandName: string,
  legalBrandName?: string
): string {
  const brand = (brandName || 'UWebBox').trim();
  const legal = (legalBrandName || '').trim();
  if (!legal || legal.toLowerCase() === brand.toLowerCase() || legal.toLowerCase() === 'uwebboxx') {
    return brand;
  }
  return `${brand} (${legal})`;
}

export function serializeSafeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
