import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import HomeShowcase from '@/components/HomeShowcase';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  return <HomeShowcase initialServices={services} settings={settings} />;
}
