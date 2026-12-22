import { z } from 'zod';

export type CmsIconName =
  | 'globe'
  | 'bot'
  | 'phone'
  | 'shield'
  | 'box'
  | 'eye'
  | 'sparkles'
  | 'zap'
  | 'chart'
  | 'truck'
  | 'layers'
  | 'code'
  | 'cpu';

export interface CmsHeroTab {
  id: string;
  label: string;
  href: string;
  headline: string;
  description: string;
  layers: { step: string; detail: string }[];
  statusText: string;
  icon: CmsIconName;
  visible: boolean;
}

export interface CmsWhyPillar {
  id: string;
  title: string;
  detail: string;
  icon: CmsIconName;
  visible: boolean;
}

export interface CmsProductItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  subcategory: string;
  availability: string;
  shortDescription: string;
  description: string;
  features: string[];
  licenseType: string;
  pricingModel: string;
  platform: string;
  productHref: string;
  ctaLabel: string;
  icon: CmsIconName;
  isPrimaryHighlight: boolean;
  isComingSoon: boolean;
  showOnHome: boolean;
  visible: boolean;
}

export interface CmsSoftwareDemoItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  icon: CmsIconName;
  live: boolean;
  visible: boolean;
}

export interface CmsSoftwareCapability {
  id: string;
  title: string;
  summary: string;
  href: string;
  ctaLabel: string;
  icon: CmsIconName;
  visible: boolean;
}

export interface CmsServicePackageTier {
  id: string;
  badge: string;
  name: string;
  planType: string;
  audience: string;
  includes: string[];
  ctaLabel: string;
  ctaHref: string;
  featured: boolean;
  visible: boolean;
}

export interface CmsCoreServiceItem {
  id: string;
  category: string;
  subcategory: string;
  badge: string;
  title: string;
  summary: string;
  points: string[];
  href: string;
  ctaLabel: string;
  icon: CmsIconName;
  showOnHome: boolean;
  visible: boolean;
}

export interface CmsSnapshotRow {
  id: string;
  label: string;
  value: string;
}

export interface CmsPrincipleItem {
  id: string;
  title: string;
  detail: string;
  visible: boolean;
}

export interface CmsContactStep {
  id: string;
  title: string;
  detail: string;
}

export interface CmsContent {
  home: {
    heroTrustPoints: string[];
    heroTabs: CmsHeroTab[];
    softwareSectionEyebrow: string;
    softwareSectionHeading: string;
    featuredSoftwareVisible: boolean;
    featuredSoftwareBadge: string;
    featuredSoftwareTitle: string;
    featuredSoftwareDescription: string;
    featuredSoftwareHref: string;
    featuredSoftwareCta: string;
    servicesSectionEyebrow: string;
    servicesSectionHeading: string;
    whySectionEyebrow: string;
    whySectionHeading: string;
    whyPillars: CmsWhyPillar[];
  };
  softwareHub: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    includedTitle: string;
    includedBullets: string[];
    demos: CmsSoftwareDemoItem[];
    capabilities: CmsSoftwareCapability[];
  };
  productsPage: {
    eyebrow: string;
    headline: string;
    subheadline: string;
  };
  products: CmsProductItem[];
  servicesPage: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    packagesHeading: string;
    servicesHeading: string;
  };
  servicePackages: CmsServicePackageTier[];
  coreServices: CmsCoreServiceItem[];
  aboutPage: {
    eyebrow: string;
    headline: string;
    description: string;
    snapshotTitle: string;
    snapshotRows: CmsSnapshotRow[];
    principlesEyebrow: string;
    principlesHeading: string;
    principles: CmsPrincipleItem[];
  };
  contactPage: {
    eyebrow: string;
    headline: string;
    subheadline: string;
    additionalPhones: string[];
    processHeading: string;
    processSteps: CmsContactStep[];
  };
  updatedAt: string;
}

export const DEFAULT_CMS_CONTENT: CmsContent = {
  home: {
    heroTrustPoints: [
      'Pixel + Server-Side CAPI included with websites',
      'Free Forever (BYOK) on Commerce AI — pay only when you scale',
    ],
    heroTabs: [
      {
        id: 'tab-nextjs-web',
        label: 'Next.js Web',
        href: '/web-development',
        headline: 'Custom Software & E-Commerce Websites',
        description:
          'High-speed Next.js websites and custom business software delivered with shopping cart, payment gateways, built-in Meta Pixel + Server-Side CAPI, and courier automation.',
        layers: [
          { step: 'Next.js Speed', detail: 'SSR/ISR rendering & Google SEO ready' },
          { step: 'Pixel & CAPI', detail: 'Included automatically for website buyers' },
          { step: 'Cart & Courier', detail: 'Online payments, orders & courier dispatch' },
        ],
        statusText: 'Custom Software & Web Engineering',
        icon: 'globe',
        visible: true,
      },
      {
        id: 'tab-meta-whatsapp',
        label: 'Meta & WhatsApp',
        href: '/services/ai-automation',
        headline: 'Comment-to-Inbox & WhatsApp Orders',
        description:
          'Auto-hide spam or negative comments on Facebook posts, move buyers straight into Messenger, capture WhatsApp numbers, and confirm orders.',
        layers: [
          { step: 'Comment Shield', detail: 'Auto-hide spam & competitor poaching' },
          { step: 'Inbox Flow', detail: 'Instant Messenger reply & buyer triage' },
          { step: 'Order Sync', detail: 'WhatsApp capture & order confirmation' },
        ],
        statusText: 'Interactive workflow preview available',
        icon: 'bot',
        visible: true,
      },
      {
        id: 'tab-ai-calling',
        label: 'AI Calling',
        href: '/services/ai-automation',
        headline: 'AI Voice Order Confirmation',
        description:
          'Automated voice calling workflows that confirm cash-on-delivery orders and follow up incoming ad leads 24/7 without manual call bottlenecks.',
        layers: [
          { step: 'Instant Call', detail: 'Triggered right after order checkout' },
          { step: 'COD Check', detail: 'Verifies buyer address & delivery intent' },
          { step: 'Status Sync', detail: 'Updates confirmed or retry queue live' },
        ],
        statusText: 'Individual service or ecosystem add-on',
        icon: 'phone',
        visible: true,
      },
      {
        id: 'tab-fraud-courier',
        label: 'Fraud & Courier',
        href: '/services/fraud-tracking',
        headline: 'Order Risk & Courier Delivery API',
        description:
          'Screen COD return ratios inside your order screen and dispatch confirmed parcels to Steadfast, Pathao, RedX, and Paperfly in one click.',
        layers: [
          { step: 'Risk Screen', detail: 'Delivery-ratio check before dispatch' },
          { step: '1-Click API', detail: 'Steadfast, Pathao, RedX & Paperfly' },
          { step: 'Live Tracking', detail: 'Delivery & return alerts in dashboard' },
        ],
        statusText: 'Integrated merchant protection',
        icon: 'shield',
        visible: true,
      },
      {
        id: 'tab-3d-eyechart',
        label: 'iChart Clinical',
        href: '/eye-chart',
        headline: 'Smart Digital Eye Chart (iChart)',
        description:
          'Explore UWebBox clinical software including our Smart Digital Eye Chart (Snellen, Tumbling E & Landolt C) with Android TV & browser support.',
        layers: [
          { step: 'Eye Chart', detail: 'Snellen, Tumbling E & Landolt C suite' },
          { step: 'Calibration', detail: 'Distance-accurate clinical optotypes' },
          { step: 'Clinic Trial', detail: '7-day clinic trial available' },
        ],
        statusText: 'Test live in your browser',
        icon: 'box',
        visible: true,
      },
    ],
    softwareSectionEyebrow: 'Custom Software & Web Engineering',
    softwareSectionHeading:
      'Launch custom websites, business software, or our Commerce AI SaaS.',
    featuredSoftwareVisible: true,
    featuredSoftwareBadge: '#1 Flagship Platform · /web-development',
    featuredSoftwareTitle: 'UWebBox Custom Software & E-Commerce Web Ecosystem',
    featuredSoftwareDescription:
      'A complete Next.js website & custom business software platform built for growth: shopping cart, bKash/Nagad/SSLCommerz/Stripe & COD checkout, built-in Meta Pixel + Server-Side CAPI, COD order-risk protection, and Steadfast/Pathao/RedX/Paperfly courier dispatch.',
    featuredSoftwareHref: '/web-development',
    featuredSoftwareCta: 'Explore Custom Software & Web',
    servicesSectionEyebrow: 'Flexible Services & Integrations',
    servicesSectionHeading:
      'Get individual service support—or connect everything together.',
    whySectionEyebrow: 'Why Modern Brands Choose UWebBox',
    whySectionHeading:
      'Engineered on Next.js for speed, ad accuracy, and automated operations.',
    whyPillars: [
      {
        id: 'why-1',
        title: 'Instant Next.js Speed & Google SEO',
        detail:
          'Server-Side Rendering (SSR) and ISR deliver sub-second page loads so paid Facebook ad clicks convert instead of bouncing on mobile networks.',
        icon: 'zap',
        visible: true,
      },
      {
        id: 'why-2',
        title: 'Built-In Pixel + Server-Side CAPI',
        detail:
          'Every UWebBox website comes with browser Meta Pixel and Server-Side Conversions API pre-configured for accurate ad attribution.',
        icon: 'chart',
        visible: true,
      },
      {
        id: 'why-3',
        title: 'Individual Service or Full Ecosystem',
        detail:
          'Start with a single automation module—like Comment-to-Inbox, AI Calling, or Fraud Protection—or run everything inside one unified website.',
        icon: 'phone',
        visible: true,
      },
      {
        id: 'why-4',
        title: 'Hardened Security & Full Ownership',
        detail:
          'Role-protected admin dashboards, server-side API validation, encrypted merchant credentials, and clean architecture built to scale.',
        icon: 'shield',
        visible: true,
      },
    ],
  },
  softwareHub: {
    eyebrow: 'UWebBox Software Hub · Complete Website & Automation Ecosystem',
    headline:
      'One fast Next.js website ecosystem—with shopping cart, payments, courier delivery, fraud protection & AI built in.',
    subheadline:
      'Launch a custom Next.js e-commerce or business software platform, or start UWebBox Commerce AI Free Forever (BYOK).',
    includedTitle: 'Included With Every UWebBox Website',
    includedBullets: [
      'Full e-commerce shopping cart, fast checkout & inventory control',
      'bKash, Nagad, SSLCommerz, Stripe & Cash-on-Delivery payments',
      'Meta Pixel + Server-Side CAPI pre-installed for ad accuracy',
      'Order-risk & fake-order protection inside your admin panel',
      'Automated Steadfast, Pathao, RedX & Paperfly courier dispatch',
    ],
    demos: [
      {
        id: 'demo-3d',
        badge: 'Live Interactive Demo',
        title: '3D Animation & Product Showcase Studio',
        description:
          'Test real-time 3D turntable motion, studio lighting, and 16:9 / 9:16 social ad framing directly in your browser.',
        href: '/web-development',
        ctaLabel: 'Explore Web & 3D Solutions',
        icon: 'box',
        live: true,
        visible: true,
      },
      {
        id: 'demo-meta',
        badge: 'Live Automation Simulator',
        title: 'Meta Comment-to-Inbox & Order Workflow',
        description:
          'See how UWebBox moderates Facebook comments, detects buyer intent, and routes customers into Messenger & WhatsApp.',
        href: '/services/ai-automation',
        ctaLabel: 'Test Workflow Demo',
        icon: 'bot',
        live: true,
        visible: true,
      },
      {
        id: 'demo-eyechart',
        badge: 'Standalone Healthcare Software',
        title: 'Clinical Digital Eye Chart',
        description:
          'Try our calibrated Snellen, Tumbling E, and Landolt C visual acuity suite built for eye clinics and optometrists.',
        href: '/eye-chart',
        ctaLabel: 'Launch Eye Chart',
        icon: 'eye',
        live: true,
        visible: true,
      },
      {
        id: 'demo-arvr',
        badge: 'Coming Soon',
        title: 'AR/VR Interactive Showroom Environment',
        description:
          'Browser-based 3D virtual showrooms and mobile AR product previews without app downloads. Early access open.',
        href: '/web-development',
        ctaLabel: 'Explore Custom Builds',
        icon: 'sparkles',
        live: false,
        visible: true,
      },
    ],
    capabilities: [
      {
        id: 'cap-cart',
        title: 'Full E-Commerce Cart, Payment Gateways & Built-In Pixel + CAPI',
        summary:
          'Complete product catalog, shopping cart, fast mobile checkout, online payment gateways (bKash, Nagad, SSLCommerz, Stripe & COD), and pre-configured Meta Pixel + Server-Side CAPI on Next.js.',
        href: '/web-development',
        ctaLabel: 'Explore Website Features',
        icon: 'globe',
        visible: true,
      },
      {
        id: 'cap-fraud',
        title: 'Integrated Order-Risk & Fraud Protection',
        summary:
          'Screen cash-on-delivery orders directly inside your website admin panel with return-ratio insights and fulfillment risk indicators before parcels are dispatched.',
        href: '/services/fraud-tracking',
        ctaLabel: 'View Fraud Protection',
        icon: 'shield',
        visible: true,
      },
      {
        id: 'cap-courier',
        title: 'Automated Courier Delivery API Dispatch',
        summary:
          'One-click parcel booking, consignments, and live status sync for Steadfast, Pathao, RedX, and Paperfly—eliminating manual copy-pasting for your operations team.',
        href: '/services/fraud-tracking',
        ctaLabel: 'See Courier Integration',
        icon: 'truck',
        visible: true,
      },
      {
        id: 'cap-calling',
        title: 'AI Voice Calling & COD Order Confirmation',
        summary:
          'Confirm customer orders and follow up on pending deliveries automatically through AI voice calling workflows synced directly with your order sheet or dashboard.',
        href: '/services/ai-automation',
        ctaLabel: 'Explore AI Automation',
        icon: 'phone',
        visible: true,
      },
      {
        id: 'cap-meta',
        title: 'Meta Comment Shield, Messenger & WhatsApp Orders',
        summary:
          'Hide spam or competitor comments automatically, pull interested buyers from Facebook comments into Messenger, collect phone/WhatsApp details, and confirm orders.',
        href: '/services/ai-automation',
        ctaLabel: 'Try Automation Demo',
        icon: 'bot',
        visible: true,
      },
    ],
  },
  productsPage: {
    eyebrow: 'Ready-to-Use Software Products · Free Forever (BYOK) Commerce AI',
    headline: 'Standalone software platforms and browser tools built by UWebBox.',
    subheadline:
      'Start with UWebBox Commerce AI Free Forever (BYOK), or explore our custom software engineering and iChart clinical suite.',
  },
  products: [
    {
      id: 'prod-website-ecosystem',
      slug: 'web-development',
      name: 'UWebBox Website & Commerce Software Ecosystem',
      category: 'Business & E-Commerce Software',
      subcategory: 'Flagship Platform',
      availability: 'Custom Build & SaaS Integration',
      shortDescription:
        'Complete Next.js e-commerce & business website platform with shopping cart, payment gateways, Pixel + CAPI, courier APIs, and AI order workflows.',
      description:
        'Built for modern brands and e-commerce stores that want one unified platform: ultra-fast Next.js storefront, shopping cart & online payment gateways, automatic Meta Pixel & Server-Side CAPI, courier API dispatch, order-risk verification, and AI calling.',
      features: [
        'Full e-commerce shopping cart, checkout, inventory & coupon management',
        'Online payment gateways (bKash, Nagad, SSLCommerz, Stripe) + Cash on Delivery',
        'Next.js SSR/ISR storefront with built-in Meta Pixel & Server-Side CAPI',
        'Integrated order-risk verification & Steadfast, Pathao, RedX, Paperfly courier API',
        'Optional AI voice calling & Facebook/WhatsApp order confirmation',
      ],
      licenseType: 'Dedicated Business Platform',
      pricingModel: 'Custom Scope · Package Subscription',
      platform: 'Desktop & mobile web (Next.js App Router + cloud deployment)',
      productHref: '/web-development',
      ctaLabel: 'Explore Custom Software & Web',
      icon: 'globe',
      isPrimaryHighlight: true,
      isComingSoon: false,
      showOnHome: false,
      visible: true,
    },
    {
      id: 'prod-eye-chart',
      slug: 'eye-chart',
      name: 'Clinical Digital Eye Chart',
      category: 'Healthcare Software',
      subcategory: 'Optometry & Clinics',
      availability: 'Live · 7-Day Clinic Trial',
      shortDescription:
        'Calibrated Snellen, Tumbling E, and Landolt C visual acuity testing suite built for clinics and optometrists.',
      description:
        'Precision visual-acuity software engineered for optometrists, eye clinics, and consultation rooms. Runs smoothly on any clinic screen with distance calibration and randomized rows from 20/200 to 20/15.',
      features: [
        'Snellen, Tumbling E, and Landolt C optotype modes',
        'Adjustable room distance and screen calibration controls',
        'Instant row randomization to prevent chart memorization',
        'White-label clinic setup & 7-day free clinic trial',
      ],
      licenseType: 'UWebBox Healthcare Software',
      pricingModel: '7-Day Free Trial · Clinic License',
      platform: 'Desktop browsers & smart clinic monitors',
      productHref: '/eye-chart',
      ctaLabel: 'Launch Eye Chart',
      icon: 'eye',
      isPrimaryHighlight: false,
      isComingSoon: false,
      showOnHome: true,
      visible: true,
    },
    {
      id: 'prod-3d-studio',
      slug: '3d-animation',
      name: '3D Animation Studio',
      category: '3D & Creative Media',
      subcategory: 'Product Showcase',
      availability: 'Live Interactive Demo',
      shortDescription:
        'Compose interactive 3D product turntables and 16:9 / 9:16 social video frames directly in your browser.',
      description:
        'Preview 3D product showcases, camera orbit animations, and studio lighting right in the browser, with instant PNG frame snapshots and scene export for campaigns and storefronts.',
      features: [
        'Interactive 3D turntable & lighting controls in browser',
        '16:9 widescreen and 9:16 vertical social ad formats',
        'Instant PNG snapshot & JSON scene specification export',
        'Custom 3D product showcase integration for websites',
      ],
      licenseType: 'Open Source & Commercial Custom Builds',
      pricingModel: 'Free Studio Demo · Custom Integration',
      platform: 'All modern desktop & mobile browsers',
      productHref: '/web-development',
      ctaLabel: 'Explore Custom 3D Web',
      icon: 'box',
      isPrimaryHighlight: false,
      isComingSoon: false,
      showOnHome: true,
      visible: true,
    },
    {
      id: 'prod-ar-vr',
      slug: 'ar-vr-environment',
      name: 'AR/VR Environment',
      category: 'Spatial Web',
      subcategory: 'Virtual Showrooms',
      availability: 'Coming Soon · Early Access',
      shortDescription:
        'App-free mobile AR product previews and interactive 3D virtual showroom environments.',
      description:
        'Upcoming WebXR and spatial showcase module enabling customers to inspect products and virtual spaces interactively from mobile devices and headsets.',
      features: [
        'Browser-based virtual showroom & spatial walkthroughs',
        'Mobile AR product preview without app store downloads',
        'Optimized 3D asset streaming for fast web loading',
      ],
      licenseType: 'UWebBox Spatial Module',
      pricingModel: 'Early access & custom brand showcases',
      platform: 'WebXR-capable mobile & desktop browsers',
      productHref: '/web-development',
      ctaLabel: 'Explore Spatial Web Builds',
      icon: 'sparkles',
      isPrimaryHighlight: false,
      isComingSoon: true,
      showOnHome: true,
      visible: true,
    },
  ],
  servicesPage: {
    eyebrow: 'UWebBox Services & Package Plans · Free Forever (BYOK) Commerce AI',
    headline:
      'Clear service packages—start Commerce AI at ৳0/mo Forever (BYOK) or book a custom build.',
    subheadline:
      'Choose Free Forever (BYOK) automation with your own API key, a complete Next.js website & custom software build, or our full all-in-one ecosystem.',
    packagesHeading: 'Choose how you want to work with UWebBox.',
    servicesHeading: 'Inspect each specialized service in detail.',
  },
  servicePackages: [
    {
      id: 'pkg-single',
      badge: 'Free Forever • BYOK',
      name: 'Commerce AI Free Forever (BYOK)',
      planType: '৳0/mo Platform Fee · Bring Your Own API Key',
      audience:
        'Start at ৳0/mo Forever with Your Own API Key (Gemini, Groq, or OpenRouter) within fair-usage limits. Upgrade or top up Pay-As-You-Go failover backup credits only when your business scales.',
      includes: [
        'Free Forever BYOK access on app.uwebbox.com within fair-usage limits',
        'Connect Gemini, Groq, or OpenRouter API keys directly',
        'Optional Pay-As-You-Go failover backup credits when scaling',
        'Upgrade anytime to managed multi-channel or AI Voice Calling plans',
      ],
      ctaLabel: 'Start Free Forever (BYOK)',
      ctaHref: 'https://app.uwebbox.com',
      featured: false,
      visible: true,
    },
    {
      id: 'pkg-website',
      badge: 'Most Popular · Website + Tracking',
      name: 'Next.js Website & Custom Software',
      planType: 'Custom Build · Project + Ecosystem Package',
      audience:
        'Complete Next.js storefront, custom business software, or ERP/POS delivered with shopping cart, payment gateways, complimentary Meta Pixel + Server-Side CAPI, courier delivery APIs, and fraud protection.',
      includes: [
        'Custom Next.js SSR/ISR website or business software (SaaS, ERP/POS)',
        'Complimentary Meta Pixel + Server-Side CAPI included exclusively',
        'Steadfast, Pathao, RedX & Paperfly 1-click courier dispatch',
        'Integrated COD order-risk panel + optional AI Calling & Inbox sync',
      ],
      ctaLabel: 'Request Custom Build',
      ctaHref: '/web-development',
      featured: true,
      visible: true,
    },
    {
      id: 'pkg-all-in-one',
      badge: 'Full Access · Everything Included',
      name: 'Complete All-In-One Ecosystem Plan',
      planType: 'Custom Scale · Full Software & Service Bundle',
      audience:
        'Use every UWebBox capability under one roof—Next.js E-Commerce Website, Comment & WhatsApp Automation, AI Voice Calling, Fraud & Courier API, plus our Digital Eye Chart.',
      includes: [
        'Full Next.js Website with Cart, Payment Gateways & Pixel + CAPI',
        'Meta Comment Shield, Messenger & WhatsApp Order Automation',
        'AI Voice Calling + Fraud Tracking & Courier Delivery API',
        'Access to all UWebBox software tools & priority team support',
      ],
      ctaLabel: 'Book Ecosystem Consultation',
      ctaHref: '/contact',
      featured: false,
      visible: true,
    },
  ],
  coreServices: [
    {
      id: 'csrv-nextjs',
      category: 'Web & E-Commerce',
      subcategory: 'Next.js Storefronts & Custom Software',
      badge: 'Includes Meta Pixel + CAPI',
      title: 'Custom Software & Next.js Websites',
      summary:
        'High-speed SSR/ISR storefronts and custom business software (SaaS, ERP/POS, Android TV) with shopping cart, payment gateways, technical Google SEO, courier APIs, and built-in Meta Pixel + Server-Side CAPI.',
      points: [
        'Instant mobile speed, shopping cart & bKash/Nagad/SSLCommerz/Stripe checkout',
        'Complimentary Meta Pixel + Server-Side CAPI for website buyers',
        'Custom admin panel, order management & courier booking',
      ],
      href: '/web-development',
      ctaLabel: 'Explore Custom Software & Web',
      icon: 'globe',
      showOnHome: true,
      visible: true,
    },
    {
      id: 'csrv-meta',
      category: 'AI & Messaging',
      subcategory: 'Facebook · Messenger · WhatsApp',
      badge: 'Free Forever • BYOK',
      title: 'Meta Comment Shield & Inbox Order Automation',
      summary:
        'Automatically hide spam or competitor comments on ad posts, reply and pull interested buyers into Messenger, capture WhatsApp numbers, and confirm orders—starting at ৳0/mo Forever with BYOK.',
      points: [
        '24/7 automatic spam & negative comment hiding',
        'Instant comment-to-Messenger buyer conversion',
        'Phone / WhatsApp collection & automated order sync',
      ],
      href: '/services/ai-automation',
      ctaLabel: 'Explore Commerce AI',
      icon: 'bot',
      showOnHome: true,
      visible: true,
    },
    {
      id: 'csrv-calling',
      category: 'AI & Messaging',
      subcategory: 'Voice Automation',
      badge: '24/7 Voice Confirmation',
      title: 'AI Voice Calling & COD Order Confirmation',
      summary:
        'Verify cash-on-delivery orders and follow up incoming ad leads automatically via AI voice calls synced straight to your order sheet or dashboard.',
      points: [
        'Instant order verification call right after checkout',
        'Cuts fake shipments & manual calling workload',
        'Confirmed / Cancel / Retry status synced live',
      ],
      href: '/services/ai-automation',
      ctaLabel: 'Explore AI Automation',
      icon: 'phone',
      showOnHome: true,
      visible: true,
    },
    {
      id: 'csrv-fraud',
      category: 'Web & E-Commerce',
      subcategory: 'Order Risk & Logistics',
      badge: 'COD Protection & Dispatch',
      title: 'Fraud Tracking & Courier Delivery API',
      summary:
        'Screen customer delivery ratios inside your order screen and dispatch confirmed parcels to Steadfast, Pathao, RedX, and Paperfly in a single click.',
      points: [
        'Return-ratio & high-risk COD order indicators',
        '1-click parcel booking for Steadfast, Pathao, RedX & Paperfly',
        'Available individually or built into UWebBox websites',
      ],
      href: '/services/fraud-tracking',
      ctaLabel: 'View Fraud & Courier API',
      icon: 'shield',
      showOnHome: true,
      visible: true,
    },
  ],
  aboutPage: {
    eyebrow: 'About UWebBox',
    headline:
      'A technology company organized around practical engineering and business-ready software.',
    description:
      'UWebBox builds high-speed Next.js e-commerce & business platforms, social & voice automation workflows, courier & fraud protection integrations, and specialized browser software for clients worldwide.',
    snapshotTitle: 'Company Profile Snapshot',
    snapshotRows: [
      { id: 'snap-1', label: 'Focus', value: 'Next.js Websites, AI Automation & Software' },
      { id: 'snap-2', label: 'Commerce AI', value: 'Free Forever (BYOK)' },
    ],
    principlesEyebrow: 'How We Build',
    principlesHeading: 'Four core principles guiding every UWebBox product and service.',
    principles: [
      {
        id: 'prin-1',
        title: 'Modular Systems Ready to Scale',
        detail:
          'Start with one automation service or a complete e-commerce website and add new modules anytime without rebuilding from scratch.',
        visible: true,
      },
      {
        id: 'prin-2',
        title: 'Server-Grade Security & Data Privacy',
        detail:
          'Merchant courier credentials, payment keys, and customer records stay protected behind strict server-side validation and role-isolated portals.',
        visible: true,
      },
      {
        id: 'prin-3',
        title: 'Conversion-Engineered Speed & Tracking',
        detail:
          'Every Next.js storefront is tuned for fast mobile loading, Google SEO, and accurate Meta Pixel + Server-Side CAPI attribution.',
        visible: true,
      },
      {
        id: 'prin-4',
        title: 'Clear UX & Practical Automation',
        detail:
          'We design clean, distraction-free interfaces and reliable automation that saves real daily operational hours for your team.',
        visible: true,
      },
    ],
  },
  contactPage: {
    eyebrow: 'Contact UWebBox · Consultation & Support Desk',
    headline: 'Discuss your project or get support directly from our team.',
    subheadline:
      'Submit your request below and our team will reach out via email and Phone / WhatsApp. Looking for Commerce AI? Start Free Forever (BYOK) at app.uwebbox.com.',
    additionalPhones: [],
    processHeading: 'What happens after you submit',
    processSteps: [
      {
        id: 'cstep-1',
        title: 'Instant Request & Project Intake',
        detail:
          'Your submission is recorded immediately and routed to the UWebBox engineering and onboarding desk.',
      },
      {
        id: 'cstep-2',
        title: 'Direct Follow-Up via Email & WhatsApp',
        detail:
          'Our team reviews your requirements and sends your architecture scope, timeline, or setup guide directly to your email and Phone / WhatsApp.',
      },
      {
        id: 'cstep-3',
        title: 'Launch & Scale When Ready',
        detail:
          'Start Commerce AI at ৳0/mo Forever with your own API key (BYOK), or kick off your custom Next.js website, software, or iChart clinic setup.',
      },
    ],
  },
  updatedAt: '2026-12-08T12:00:00.000Z',
};

const iconSchema = z.enum([
  'globe',
  'bot',
  'phone',
  'shield',
  'box',
  'eye',
  'sparkles',
  'zap',
  'chart',
  'truck',
  'layers',
  'code',
  'cpu',
]);

const safeLinkSchema = z
  .string()
  .trim()
  .min(1)
  .max(240)
  .refine(
    (v) =>
      (v.startsWith('/') && !v.startsWith('//')) ||
      v.startsWith('#') ||
      v.startsWith('https://') ||
      v.startsWith('http://'),
    { message: 'Link must start with /, #, https://, or http://' }
  );

export const CmsContentUpdateSchema = z
  .object({
    home: z
      .object({
        heroTrustPoints: z.array(z.string().trim().min(2).max(160)).max(8),
        heroTabs: z
          .array(
            z.object({
              id: z.string().trim().min(1).max(80),
              label: z.string().trim().min(1).max(40),
              href: safeLinkSchema,
              headline: z.string().trim().min(2).max(120),
              description: z.string().trim().min(4).max(360),
              layers: z
                .array(
                  z.object({
                    step: z.string().trim().min(1).max(40),
                    detail: z.string().trim().min(2).max(120),
                  })
                )
                .min(1)
                .max(6),
              statusText: z.string().trim().min(2).max(100),
              icon: iconSchema,
              visible: z.boolean(),
            })
          )
          .min(1)
          .max(10),
        softwareSectionEyebrow: z.string().trim().min(2).max(100),
        softwareSectionHeading: z.string().trim().min(4).max(180),
        featuredSoftwareVisible: z.boolean(),
        featuredSoftwareBadge: z.string().trim().min(2).max(90),
        featuredSoftwareTitle: z.string().trim().min(4).max(140),
        featuredSoftwareDescription: z.string().trim().min(10).max(520),
        featuredSoftwareHref: safeLinkSchema,
        featuredSoftwareCta: z.string().trim().min(2).max(60),
        servicesSectionEyebrow: z.string().trim().min(2).max(100),
        servicesSectionHeading: z.string().trim().min(4).max(180),
        whySectionEyebrow: z.string().trim().min(2).max(100),
        whySectionHeading: z.string().trim().min(4).max(180),
        whyPillars: z
          .array(
            z.object({
              id: z.string().trim().min(1).max(80),
              title: z.string().trim().min(2).max(120),
              detail: z.string().trim().min(6).max(360),
              icon: iconSchema,
              visible: z.boolean(),
            })
          )
          .min(1)
          .max(12),
      })
      .optional(),
    softwareHub: z
      .object({
        eyebrow: z.string().trim().min(2).max(120),
        headline: z.string().trim().min(6).max(220),
        subheadline: z.string().trim().min(10).max(460),
        includedTitle: z.string().trim().min(2).max(100),
        includedBullets: z.array(z.string().trim().min(2).max(180)).min(1).max(12),
        demos: z
          .array(
            z.object({
              id: z.string().trim().min(1).max(80),
              badge: z.string().trim().min(2).max(80),
              title: z.string().trim().min(2).max(140),
              description: z.string().trim().min(6).max(360),
              href: safeLinkSchema,
              ctaLabel: z.string().trim().min(2).max(60),
              icon: iconSchema,
              live: z.boolean(),
              visible: z.boolean(),
            })
          )
          .max(20),
        capabilities: z
          .array(
            z.object({
              id: z.string().trim().min(1).max(80),
              title: z.string().trim().min(2).max(140),
              summary: z.string().trim().min(6).max(420),
              href: safeLinkSchema,
              ctaLabel: z.string().trim().min(2).max(60),
              icon: iconSchema,
              visible: z.boolean(),
            })
          )
          .max(20),
      })
      .optional(),
    productsPage: z
      .object({
        eyebrow: z.string().trim().min(2).max(120),
        headline: z.string().trim().min(6).max(200),
        subheadline: z.string().trim().min(10).max(420),
      })
      .optional(),
    products: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          slug: z.string().trim().min(1).max(80),
          name: z.string().trim().min(2).max(140),
          category: z.string().trim().min(2).max(80),
          subcategory: z.string().trim().max(80),
          availability: z.string().trim().min(2).max(90),
          shortDescription: z.string().trim().min(6).max(320),
          description: z.string().trim().min(10).max(600),
          features: z.array(z.string().trim().min(2).max(200)).min(1).max(12),
          licenseType: z.string().trim().min(2).max(100),
          pricingModel: z.string().trim().min(2).max(100),
          platform: z.string().trim().min(2).max(140),
          productHref: safeLinkSchema,
          ctaLabel: z.string().trim().min(2).max(60),
          icon: iconSchema,
          isPrimaryHighlight: z.boolean(),
          isComingSoon: z.boolean(),
          showOnHome: z.boolean(),
          visible: z.boolean(),
        })
      )
      .max(30)
      .optional(),
    servicesPage: z
      .object({
        eyebrow: z.string().trim().min(2).max(120),
        headline: z.string().trim().min(6).max(200),
        subheadline: z.string().trim().min(10).max(420),
        packagesHeading: z.string().trim().min(4).max(160),
        servicesHeading: z.string().trim().min(4).max(160),
      })
      .optional(),
    servicePackages: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          badge: z.string().trim().min(2).max(80),
          name: z.string().trim().min(2).max(120),
          planType: z.string().trim().min(2).max(120),
          audience: z.string().trim().min(6).max(420),
          includes: z.array(z.string().trim().min(2).max(200)).min(1).max(12),
          ctaLabel: z.string().trim().min(2).max(60),
          ctaHref: safeLinkSchema,
          featured: z.boolean(),
          visible: z.boolean(),
        })
      )
      .max(12)
      .optional(),
    coreServices: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(80),
          category: z.string().trim().min(2).max(80),
          subcategory: z.string().trim().max(80),
          badge: z.string().trim().min(2).max(90),
          title: z.string().trim().min(2).max(140),
          summary: z.string().trim().min(6).max(460),
          points: z.array(z.string().trim().min(2).max(200)).min(1).max(12),
          href: safeLinkSchema,
          ctaLabel: z.string().trim().min(2).max(60),
          icon: iconSchema,
          showOnHome: z.boolean(),
          visible: z.boolean(),
        })
      )
      .max(30)
      .optional(),
    aboutPage: z
      .object({
        eyebrow: z.string().trim().min(2).max(100),
        headline: z.string().trim().min(6).max(220),
        description: z.string().trim().min(10).max(520),
        snapshotTitle: z.string().trim().min(2).max(100),
        snapshotRows: z
          .array(
            z.object({
              id: z.string().trim().min(1).max(80),
              label: z.string().trim().min(1).max(60),
              value: z.string().trim().min(1).max(140),
            })
          )
          .max(10),
        principlesEyebrow: z.string().trim().min(2).max(100),
        principlesHeading: z.string().trim().min(4).max(180),
        principles: z
          .array(
            z.object({
              id: z.string().trim().min(1).max(80),
              title: z.string().trim().min(2).max(140),
              detail: z.string().trim().min(6).max(400),
              visible: z.boolean(),
            })
          )
          .max(12),
      })
      .optional(),
    contactPage: z
      .object({
        eyebrow: z.string().trim().min(2).max(120),
        headline: z.string().trim().min(6).max(200),
        subheadline: z.string().trim().min(10).max(420),
        additionalPhones: z.array(z.string().trim().min(4).max(80)).max(6),
        processHeading: z.string().trim().min(2).max(140),
        processSteps: z
          .array(
            z.object({
              id: z.string().trim().min(1).max(80),
              title: z.string().trim().min(2).max(120),
              detail: z.string().trim().min(6).max(360),
            })
          )
          .max(8),
      })
      .optional(),
  })
  .strict();

export type CmsContentUpdateInput = z.infer<typeof CmsContentUpdateSchema>;

export function cloneDefaultCmsContent(): CmsContent {
  return JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT)) as CmsContent;
}
