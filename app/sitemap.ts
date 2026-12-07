import type { MetadataRoute } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { sanitizeSiteUrl } from '@/lib/site-settings';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings();
  const baseUrl = sanitizeSiteUrl(
    settings.seo.canonicalUrl,
    'https://uwebboxx.com'
  );
  const lastModified = new Date(settings.updatedAt || Date.now());

  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
  }> = [
    { path: '/', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/services', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/services/ai-automation', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services/software-engineering', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services/commerce-intelligence', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/services/web-commerce', changeFrequency: 'monthly', priority: 0.75 },
    { path: '/products', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/products/eye-chart', changeFrequency: 'monthly', priority: 0.85 },
    { path: '/products/3d-studio', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/developers', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/ai-lab', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/work', changeFrequency: 'monthly', priority: 0.75 },
    { path: '/pricing', changeFrequency: 'monthly', priority: 0.75 },
    { path: '/insights', changeFrequency: 'weekly', priority: 0.75 },
    { path: '/contact', changeFrequency: 'monthly', priority: 0.85 },
    { path: '/portal', changeFrequency: 'monthly', priority: 0.6 },
    { path: '/privacy', changeFrequency: 'yearly', priority: 0.4 },
    { path: '/terms', changeFrequency: 'yearly', priority: 0.4 },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
