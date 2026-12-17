import type { MetadataRoute } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  normalizePrimaryCanonicalUrl,
} from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const baseUrl = normalizePrimaryCanonicalUrl(
    settings.seo.canonicalUrl,
    PRIMARY_SITE_URL
  );

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/services',
          '/services/',
          '/eye-chart',
          '/web-development',
          '/pricing',
          '/about',
          '/contact',
          '/privacy',
          '/terms',
          '/data-deletion',
        ],
        disallow: ['/admin-uwebbox', '/admin-uwebbox/', '/api/', '/portal'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
