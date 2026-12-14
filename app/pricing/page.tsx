import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import PricingView from '@/components/PricingView';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/pricing',
  title: 'Pricing — Commerce AI SaaS Plans & Custom Website Packages',
  description:
    'Transparent USD and BDT pricing for UWebBox Commerce AI SaaS plans (bKash/Nagad & global cards) and Custom Website & E-Commerce Store development.',
});

export default async function PricingPage() {
  const settings = await getSiteSettings();
  return <PricingView settings={settings} />;
}
