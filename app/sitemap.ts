import type { MetadataRoute } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  normalizePrimaryCanonicalUrl,
} from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings();
  const baseUrl = normalizePrimaryCanonicalUrl(
    settings.seo.canonicalUrl,
    PRIMARY_SITE_URL
  );
  const lastModified = new Date(settings.updatedAt || Date.now());

  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
  }> = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/software', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/software/3d-animation', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/software/ar-vr-environment', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/eye-chart', changeFrequency: 'monthly', priority: 0.9 },
    { path: '/products', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/services/software-engineering', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services/ai-automation', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services/ai-calling', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services/fraud-tracking', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/developers', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.9 },
    { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
  ];

  return routes.map((route) => ({
    url: route.path === '/' ? baseUrl : `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
