import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import WebDevelopmentView from '@/components/WebDevelopmentView';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/web-development',
  title: 'Custom Websites & E-Commerce Stores — Built-in UWebBox Ecosystem Bridge',
  description:
    'Landing Pages, Full E-Commerce Stores, and Custom Web Apps by UWebBox with Built-in Fraud Shield & Meta CAPI Ready architecture.',
});

export default async function WebDevelopmentPage() {
  const settings = await getSiteSettings();
  return <WebDevelopmentView settings={settings} />;
}
