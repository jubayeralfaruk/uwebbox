import type { MetadataRoute } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { sanitizeSiteUrl } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const baseUrl = sanitizeSiteUrl(
    settings.seo.canonicalUrl,
    'https://uwebboxx.com'
  );

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/services',
          '/services/',
          '/products',
          '/products/',
          '/developers',
          '/ai-lab',
          '/about',
          '/work',
          '/pricing',
          '/insights',
          '/contact',
          '/portal',
          '/privacy',
          '/terms',
        ],
        disallow: ['/admin-uwebbox', '/admin-uwebbox/', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
