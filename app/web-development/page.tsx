import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import WebDevelopmentView from '@/components/WebDevelopmentView';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/web-development',
  title: 'Custom Software, Web Apps & E-Commerce Stores — UWebBox Engineering',
  description:
    'Custom Business Software (SaaS, ERP/POS, Android TV apps), Landing Pages, and Full Next.js E-Commerce Stores with Built-in Fraud Shield & Meta CAPI.',
});

export default async function WebDevelopmentPage() {
  const settings = await getSiteSettings();
  return <WebDevelopmentView settings={settings} />;
}
