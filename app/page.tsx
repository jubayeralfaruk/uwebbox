import { getCmsContent, getSiteSettings, listServices } from '@/lib/server/mongodb';
import HomeShowcase from '@/components/HomeShowcase';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [services, settings, cms] = await Promise.all([
    listServices(),
    getSiteSettings(),
    getCmsContent(),
  ]);

  return (
    <HomeShowcase
      initialServices={services}
      settings={settings}
      cms={cms}
    />
  );
}
