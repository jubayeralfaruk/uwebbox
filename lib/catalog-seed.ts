import type { ServiceCategory } from './security';

export interface UWebBoxService {
  id: string;
  slug: string;
  number: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  summary: string;
  deliverables: string[];
  pricingNote: string;
  featured: boolean;
  createdAt: string;
}

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  'ai-automation': 'AI & Meta Automation',
  'web-commerce': 'Web & Courier APIs',
  'products-tools': 'Products & Free Tools',
};

export const INITIAL_UWEBBOX_SERVICES: UWebBoxService[] = [
  {
    id: 'srv-meta-ai',
    slug: 'meta-ai-comment-inbox-automation',
    number: '01',
    title: 'Meta AI Comment Shield & Inbox Conversion',
    category: 'ai-automation',
    categoryLabel: CATEGORY_LABELS['ai-automation'],
    summary:
      'Automatically hides spam and competitor poaching on Facebook posts, reads buyer intent in comments, moves prospects straight to Messenger Inbox, and confirms product orders without manual moderators.',
    deliverables: [
      'Automatic comment hiding & moderation rules',
      'Intent extraction from Bangla & English comments',
      'Instant comment-to-Messenger routing & order confirmation',
    ],
    pricingNote: 'Custom monthly deployment',
    featured: true,
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'srv-ai-voice',
    slug: 'ai-voice-direct-call-automation',
    number: '02',
    title: 'AI Voice & Direct Text-to-Call Workflows',
    category: 'ai-automation',
    categoryLabel: CATEGORY_LABELS['ai-automation'],
    summary:
      'Conversational AI voice agents that confirm cash-on-delivery orders and follow up with leads automatically, alongside our upcoming direct text-to-phone calling module.',
    deliverables: [
      'Automated order-confirmation voice calls',
      'Direct text-to-phone call dispatch (in rollout)',
      'Call outcome webhooks synced to your CRM',
    ],
    pricingNote: 'Usage-based or retainer',
    featured: true,
    createdAt: '2026-01-12T09:00:00.000Z',
  },
  {
    id: 'srv-nextjs-pixel',
    slug: 'nextjs-react-websites-meta-pixel',
    number: '03',
    title: 'Next.js & React Websites with Pixel & CAPI',
    category: 'web-commerce',
    categoryLabel: CATEGORY_LABELS['web-commerce'],
    summary:
      'Fast, conversion-engineered storefronts and corporate web platforms built on Next.js and React, delivered with server-side Meta Conversions API (CAPI) and Pixel deduplication configured from day one.',
    deliverables: [
      'App Router Next.js & React frontend architecture',
      'Meta Pixel + Server-Side CAPI event deduplication',
      'MongoDB + Node.js API backend with JWT security',
    ],
    pricingNote: 'Fixed project scope',
    featured: true,
    createdAt: '2026-01-14T09:00:00.000Z',
  },
  {
    id: 'srv-courier-fraud',
    slug: 'courier-api-fake-order-checker',
    number: '04',
    title: 'Courier API Integration & Fake-Number Checker',
    category: 'web-commerce',
    categoryLabel: CATEGORY_LABELS['web-commerce'],
    summary:
      'Direct API integrations with Steadfast, Pathao, RedX, and Paperfly paired with our cross-courier delivery-ratio engine that flags fake numbers and habitual non-receiving buyers before dispatch.',
    deliverables: [
      'Multi-courier booking & live tracking APIs',
      'Real-time phone delivery ratio & return-rate lookup',
      'Automated high-risk order hold & advance-payment triggers',
    ],
    pricingNote: 'API setup + optional SLA',
    featured: true,
    createdAt: '2026-01-16T09:00:00.000Z',
  },
  {
    id: 'srv-eye-chart',
    slug: 'uwebbox-clinical-eye-chart',
    number: '05',
    title: 'UWebBox Clinical Digital Eye Chart',
    category: 'products-tools',
    categoryLabel: CATEGORY_LABELS['products-tools'],
    summary:
      'Our proprietary precision vision-testing suite built for optometrists and clinics, supporting calibrated Snellen, Tumbling E, and Landolt C acuity testing across standard consultation distances.',
    deliverables: [
      'Distance-calibrated Snellen, Tumbling E & Landolt C optotypes',
      'Randomizable acuity rows from 20/200 to 20/15',
      'Clinic-ready white-label licensing & custom modules',
    ],
    pricingNote: 'Proprietary product',
    featured: false,
    createdAt: '2026-01-18T09:00:00.000Z',
  },
  {
    id: 'srv-3d-video',
    slug: 'open-source-3d-video-studio',
    number: '06',
    title: 'UWebBox Open Source 3D Model & Video Studio',
    category: 'products-tools',
    categoryLabel: CATEGORY_LABELS['products-tools'],
    summary:
      'Our open source community 3D model & promotional video tool hosted on a dedicated UWebBox subdomain so merchants, designers, and developers can compose 3D showcase clips freely in the browser.',
    deliverables: [
      'Open Source MIT-style community access on dedicated subdomain',
      'Interactive 3D camera orbit, lighting & 16:9 / 9:16 social formats',
      'Free browser rendering & WebM promotional clip export',
    ],
    pricingNote: 'Open Source Project · Free',
    featured: false,
    createdAt: '2026-01-20T09:00:00.000Z',
  },
];
