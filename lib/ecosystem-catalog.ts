/**
 * Canonical, future-ready content & domain architecture for UWebBox.
 *
 * Designed so future Admin CMS modules can manage services, products, divisions,
 * pricing models, case studies, insights, and developer resources without
 * refactoring page templates.
 *
 * Note: Unconfirmed commercial items are explicitly marked with status: 'draft'
 * or 'planned' and never present invented prices, customer counts, or claims.
 */

export type ContentStatus = 'active' | 'draft' | 'planned' | 'demo';

export type DivisionSlug =
  | 'ai-automation'
  | 'software-engineering'
  | 'commerce-intelligence'
  | 'digital-products'
  | 'developer-resources';

export interface BusinessDivision {
  id: DivisionSlug;
  number: string;
  name: string;
  shortName: string;
  href: string;
  kicker: string;
  summary: string;
  focusAreas: string[];
  status: ContentStatus;
  statusLabel: string;
}

export interface FutureServiceRecord {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  division: DivisionSlug;
  features: string[];
  benefits: string[];
  deliveryProcess: string[];
  targetCustomers: string[];
  pricingModel: 'custom-scope' | 'retainer' | 'subscription-planned' | 'open-source';
  freeOrPaidStatus: 'paid-tbd' | 'free-open-source' | 'freemium-planned';
  availability: 'accepting-briefs' | 'draft-definition' | 'demo-preview';
  relatedProducts: string[];
  ctaLabel: string;
  ctaHref: string;
  seo: {
    title: string;
    description: string;
  };
  displayOrder: number;
  status: ContentStatus;
}

export interface FutureProductRecord {
  id: string;
  slug: string;
  name: string;
  category: string;
  division: DivisionSlug;
  shortDescription: string;
  description: string;
  features: string[];
  platformCompatibility: string[];
  pricingModel: string;
  licenseType: string;
  availability: string;
  documentationHref: string;
  productHref: string;
  supportNote: string;
  seo: {
    title: string;
    description: string;
  };
  status: ContentStatus;
}

export interface EngineeringPrinciple {
  number: string;
  title: string;
  detail: string;
}

export interface DraftEngagementModel {
  id: string;
  name: string;
  audience: string;
  structure: string;
  highlights: string[];
  statusLabel: string;
}

export interface DraftInsightEntry {
  slug: string;
  category: string;
  title: string;
  summary: string;
  readingScope: string;
  status: 'draft';
}

export interface DraftCaseStudySlot {
  id: string;
  division: string;
  title: string;
  scopeSummary: string;
  architectureNotes: string[];
  status: 'draft';
}

export const BUSINESS_DIVISIONS: BusinessDivision[] = [
  {
    id: 'ai-automation',
    number: '01',
    name: 'AI & Business Automation',
    shortName: 'AI Automation',
    href: '/services/ai-automation',
    kicker: 'Meta Comments · Messenger · WhatsApp · AI Voice',
    summary:
      'Automate comment moderation, turn post comments into Messenger & WhatsApp orders, and confirm deliveries with AI voice calling.',
    focusAreas: [
      'Auto-hide spam & negative comments on Facebook posts',
      'Move interested buyers from comments straight to Messenger',
      'Collect phone/WhatsApp details & confirm orders automatically',
      'Automated AI voice calling for order & lead confirmation',
    ],
    status: 'active',
    statusLabel: 'Individual Service or Ecosystem Add-On',
  },
  {
    id: 'software-engineering',
    number: '02',
    name: 'Software & Web Engineering',
    shortName: 'Next.js Websites',
    href: '/services/software-engineering',
    kicker: 'Next.js Storefronts · Built-In Pixel & CAPI · Custom Portals',
    summary:
      'Fast, SEO-optimized Next.js websites and e-commerce platforms delivered with built-in Meta Pixel & CAPI tracking, courier delivery APIs, and custom admin dashboards.',
    focusAreas: [
      'Next.js SSR/ISR websites engineered for instant speed & Google SEO',
      'Built-in Meta Pixel & Server-Side CAPI included with every website',
      'Automated courier booking & delivery status integration',
      'Custom client portals, admin panels & scalable API backends',
    ],
    status: 'active',
    statusLabel: 'Full Website & Custom Software',
  },
  {
    id: 'commerce-intelligence',
    number: '03',
    name: 'Commerce Intelligence',
    shortName: 'Fraud & Courier Protection',
    href: '/services/fraud-tracking',
    kicker: 'Order Risk Screening · COD Protection · Courier APIs',
    summary:
      'Protect cash-on-delivery operations with integrated order-risk verification, return-ratio screening, and automated Steadfast, Pathao, RedX & Paperfly courier workflows.',
    focusAreas: [
      'Order risk & return-history screening before dispatch',
      'Integrated directly into your website or order dashboard',
      'Automated Steadfast, Pathao, RedX & Paperfly parcel booking',
      'Clear low-risk, mixed, and high-return fulfillment flags',
    ],
    status: 'active',
    statusLabel: 'Integrated Software & Service',
  },
  {
    id: 'digital-products',
    number: '04',
    name: 'Digital Products',
    shortName: 'Software & Demos',
    href: '/software',
    kicker: 'Website Ecosystem · Clinical Eye Chart · 3D & AR/VR',
    summary:
      'Ready-to-experience UWebBox software platforms and interactive demos, from our complete business website ecosystem to clinical vision and 3D showcase tools.',
    focusAreas: [
      'UWebBox Business & E-Commerce Website Ecosystem (/software)',
      'Clinical Digital Eye Chart for clinics & optometrists (/eye-chart)',
      '3D Animation Showcase Studio & upcoming AR/VR environments',
    ],
    status: 'active',
    statusLabel: 'Live Software & Interactive Demos',
  },
  {
    id: 'developer-resources',
    number: '05',
    name: 'Developer Resources & Open Source',
    shortName: 'Developers',
    href: '/developers',
    kicker: 'Open Source Tools · Clean APIs · Security Standards',
    summary:
      'Open-source browser tools, clean webhook & courier integration standards, and hardened Next.js engineering practices maintained by UWebBox.',
    focusAreas: [
      '3D Animation & Showcase Studio open-source browser workspace',
      'Webhook, courier, and messaging API integration standards',
      'Server-side security, rate limiting & modern Next.js architecture',
    ],
    status: 'active',
    statusLabel: 'Open Source & Technical Hub',
  },
];

export const FUTURE_SERVICE_RECORDS: FutureServiceRecord[] = [
  {
    id: 'svc-ai-messaging',
    slug: 'ai-business-automation-workflows',
    name: 'Messaging & Workflow Automation Architecture',
    shortDescription:
      'Automated comment moderation, inbox routing, and operational webhook workflows built for high-volume business teams.',
    detailedDescription:
      'Draft service blueprint covering event-driven webhook receivers, deterministic moderation rules, Messenger inbox handoffs, and optional future AI classification behind a provider-agnostic server layer.',
    division: 'ai-automation',
    features: [
      'Event-driven Meta Graph webhook processing',
      'Configurable comment moderation & privacy filtering rules',
      'Structured inbox routing & CRM handoff payloads',
      'Provider-agnostic AI boundary for future model selection',
    ],
    benefits: [
      'Faster response consistency without sacrificing human oversight',
      'No lock-in to a single third-party AI vendor',
      'Audit-ready request validation and server-side rate limiting',
    ],
    deliveryProcess: [
      'Discovery & workflow mapping',
      'Webhook & security boundary design',
      'Controlled staging validation',
      'Production rollout & handover documentation',
    ],
    targetCustomers: [
      'Commerce operations teams',
      'Service businesses managing social inquiries',
      'Organizations automating repetitive customer triage',
    ],
    pricingModel: 'custom-scope',
    freeOrPaidStatus: 'paid-tbd',
    availability: 'draft-definition',
    relatedProducts: ['ai-lab-preview'],
    ctaLabel: 'Discuss Workflow Scope',
    ctaHref: '/contact',
    seo: {
      title: 'AI & Business Automation Workflows',
      description:
        'Structured business automation, messaging workflows, and provider-agnostic AI architecture by UWebBox.',
    },
    displayOrder: 1,
    status: 'draft',
  },
  {
    id: 'svc-web-platforms',
    slug: 'software-web-engineering',
    name: 'Custom Web Platforms & Full-Stack Systems',
    shortDescription:
      'TypeScript, Next.js, React, and Node.js applications engineered for clarity, speed, and long-term maintainability.',
    detailedDescription:
      'Draft service blueprint for corporate ecosystems, interactive SaaS web applications, role-separated client portals, and API-backed operational dashboards.',
    division: 'software-engineering',
    features: [
      'Next.js App Router & React 19 modular frontend architecture',
      'Typed API routes with Zod validation and auth boundaries',
      'MongoDB/Mongoose or relational database integration readiness',
      'Technical SEO, semantic HTML & WCAG-aligned accessibility',
    ],
    benefits: [
      'Clean separation of public site, client workspace, and admin tools',
      'Predictable performance across desktop and mobile devices',
      'Structured codebase ready for incremental feature expansion',
    ],
    deliveryProcess: [
      'System architecture & content modeling',
      'Design system & responsive interface engineering',
      'API hardening & automated testing',
      'Deployment review & technical documentation',
    ],
    targetCustomers: [
      'Growing software and technology companies',
      'Digital commerce brands needing custom web infrastructure',
      'Clinics and B2B teams requiring bespoke portals',
    ],
    pricingModel: 'custom-scope',
    freeOrPaidStatus: 'paid-tbd',
    availability: 'accepting-briefs',
    relatedProducts: ['eye-chart', '3d-studio'],
    ctaLabel: 'Submit Technical Brief',
    ctaHref: '/contact',
    seo: {
      title: 'Software & Web Engineering',
      description:
        'Full-stack Next.js, React, TypeScript, and API systems built by UWebBox.',
    },
    displayOrder: 2,
    status: 'draft',
  },
  {
    id: 'svc-commerce-intel',
    slug: 'commerce-intelligence-systems',
    name: 'Commerce Intelligence & Order Risk Tooling',
    shortDescription:
      'Storefront analytics architecture, server-side event pipelines, and courier risk evaluation workflows.',
    detailedDescription:
      'Draft service blueprint covering clean conversion tracking, storefront checkout telemetry, and structured merchant courier-risk integrations. Currently demonstrated publicly using fictional sample data only.',
    division: 'commerce-intelligence',
    features: [
      'Interactive Fraud Checker demonstration with fictional sample records',
      'Clean provider-adapter boundary for future merchant courier APIs',
      'Server-side conversion event architecture (Meta Pixel / CAPI ready)',
      'Order verification UX patterns for cash-on-delivery stores',
    ],
    benefits: [
      'Clear separation between demonstration data and live merchant credentials',
      'Extensible architecture ready when official courier agreements are active',
      'Transparent risk presentation for fulfillment teams',
    ],
    deliveryProcess: [
      'Storefront & order-flow audit',
      'Telemetry & webhook specification',
      'Merchant credential isolation & API integration',
      'Operational dashboard setup',
    ],
    targetCustomers: [
      'Direct-to-consumer e-commerce operators',
      'Multi-channel retail teams managing COD fulfillment',
    ],
    pricingModel: 'custom-scope',
    freeOrPaidStatus: 'paid-tbd',
    availability: 'demo-preview',
    relatedProducts: ['fraud-checker-demo'],
    ctaLabel: 'Explore Commerce Intelligence',
    ctaHref: '/services/commerce-intelligence',
    seo: {
      title: 'Commerce Intelligence & Order Risk Systems',
      description:
        'Storefront telemetry, conversion tracking architecture, and interactive courier risk demo by UWebBox.',
    },
    displayOrder: 3,
    status: 'demo',
  },
];

export const FUTURE_PRODUCT_RECORDS: FutureProductRecord[] = [
  {
    id: 'prod-website-ecosystem',
    slug: 'software',
    name: 'UWebBox Website & Commerce Software Ecosystem',
    category: 'Flagship Business Platform',
    division: 'software-engineering',
    shortDescription:
      'Complete Next.js business & e-commerce website platform with built-in Meta Pixel & CAPI, courier delivery automation, fraud protection, and AI order workflows.',
    description:
      'Built for modern brands and e-commerce businesses that want one unified platform: ultra-fast Next.js storefront, automatic Meta Pixel & Server-Side CAPI tracking, courier API dispatch, order-risk verification, AI voice confirmation, and comment-to-inbox automation.',
    features: [
      'Full e-commerce shopping cart, checkout, inventory & coupon management',
      'Online payment gateways (bKash, Nagad, SSLCommerz, Stripe) + Cash on Delivery',
      'Next.js SSR/ISR storefront with built-in Meta Pixel & Server-Side CAPI',
      'Integrated order-risk verification & Steadfast, Pathao, RedX, Paperfly courier API',
      'Optional AI voice calling & Facebook/WhatsApp order confirmation',
    ],
    platformCompatibility: [
      'Desktop & mobile web (Next.js App Router + cloud deployment)',
      'Custom domain, admin panel & merchant API integrations',
    ],
    pricingModel: 'Custom package or full ecosystem deployment',
    licenseType: 'Dedicated Business Platform',
    availability: 'Available Now · Live Demos Ready',
    documentationHref: '/software',
    productHref: '/software',
    supportNote: 'Includes consultation, setup, and Meta Pixel integration.',
    seo: {
      title: 'UWebBox Software & Website Ecosystem',
      description:
        'Next.js business and e-commerce software ecosystem with built-in Pixel/CAPI, fraud screening, courier automation, and AI calling.',
    },
    status: 'active',
  },
  {
    id: 'prod-eye-chart',
    slug: 'eye-chart',
    name: 'UWebBox Clinical Digital Eye Chart',
    category: 'Healthcare & Optometry Software',
    division: 'digital-products',
    shortDescription:
      'Calibrated browser-based visual acuity software supporting Snellen, Tumbling E, and Landolt C charts for clinics and optometrists.',
    description:
      'Precision visual-acuity software engineered for optometrists, eye clinics, and consultation rooms. Runs smoothly on any clinic screen with distance calibration and randomized rows from 20/200 to 20/15.',
    features: [
      'Snellen, Tumbling E, and Landolt C optotype modes',
      'Adjustable room distance and screen calibration controls',
      'Instant row randomization to prevent chart memorization',
      'White-label clinic setup & dedicated display support',
    ],
    platformCompatibility: [
      'Desktop browsers & smart clinic monitors',
      'Tablet & consultation room displays',
    ],
    pricingModel: 'Clinic license & custom deployment',
    licenseType: 'UWebBox Healthcare Software',
    availability: 'Live Interactive Product',
    documentationHref: '/eye-chart',
    productHref: '/eye-chart',
    supportNote: 'Try the interactive chart directly or book a clinic setup.',
    seo: {
      title: 'Clinical Digital Eye Chart — Optometry Vision Software',
      description:
        'Calibrated Snellen, Tumbling E, and Landolt C digital eye chart software by UWebBox.',
    },
    status: 'active',
  },
  {
    id: 'prod-3d-studio',
    slug: '3d-animation',
    name: '3D Animation & Product Showcase Studio',
    category: '3D & Interactive Media',
    division: 'developer-resources',
    shortDescription:
      'Interactive browser 3D animation and product turntable studio for 16:9 widescreen and 9:16 social video framing.',
    description:
      'Preview 3D product showcases, camera orbit animations, and studio lighting right in the browser, with instant PNG frame snapshots and scene export for campaigns and storefronts.',
    features: [
      'Interactive 3D turntable & lighting controls in browser',
      '16:9 widescreen and 9:16 vertical social ad formats',
      'Instant PNG snapshot & JSON scene specification export',
      'Custom 3D product showcase integration for websites',
    ],
    platformCompatibility: [
      'All modern desktop & mobile browsers',
      'Embeddable in Next.js storefronts & campaign pages',
    ],
    pricingModel: 'Free Studio Demo · Custom 3D Integration Available',
    licenseType: 'Open Source & Commercial Custom Builds',
    availability: 'Live Interactive Demo',
    documentationHref: '/software/3d-animation',
    productHref: '/software/3d-animation',
    supportNote: 'Test the live 3D studio or request custom 3D product visuals.',
    seo: {
      title: '3D Animation & Product Showcase Studio',
      description:
        'Interactive browser 3D animation and product showcase studio by UWebBox.',
    },
    status: 'active',
  },
  {
    id: 'prod-ar-vr',
    slug: 'ar-vr-environment',
    name: 'AR/VR Interactive Environment',
    category: 'Spatial & Immersive Web',
    division: 'digital-products',
    shortDescription:
      'Immersive browser-based 3D, AR product placement, and virtual showroom environments for brands and real estate.',
    description:
      'Upcoming WebXR and spatial showcase module enabling customers to inspect products and virtual spaces interactively from mobile devices and headsets.',
    features: [
      'Browser-based virtual showroom & spatial walkthroughs',
      'Mobile AR product preview without app store downloads',
      'Optimized 3D asset streaming for fast web loading',
    ],
    platformCompatibility: ['WebXR-capable browsers', 'Mobile & desktop web'],
    pricingModel: 'Early access & custom brand showcases',
    licenseType: 'UWebBox Spatial Module',
    availability: 'Coming Soon · Early Access Booking',
    documentationHref: '/software/ar-vr-environment',
    productHref: '/software/ar-vr-environment',
    supportNote: 'Book a consultation for custom virtual showroom projects.',
    seo: {
      title: 'AR/VR Interactive Web Environments',
      description:
        'Upcoming browser-based AR product preview and virtual showroom environments by UWebBox.',
    },
    status: 'planned',
  },
];

export const ENGINEERING_PRINCIPLES: EngineeringPrinciple[] = [
  {
    number: '01',
    title: 'Modular Systems Over Monolithic Templates',
    detail:
      'Every website, portal, and product is structured around typed data contracts so new divisions, plans, and integrations can be introduced incrementally without rewriting the core.',
  },
  {
    number: '02',
    title: 'Security Boundaries Built Into the Server Layer',
    detail:
      'Credentials stay server-side, inputs are validated against strict schemas, role permissions are enforced per route, and experimental features never leak private configuration.',
  },
  {
    number: '03',
    title: 'Provider-Agnostic External Integrations',
    detail:
      'Whether connecting future AI models, authentication providers, or logistics APIs, UWebBox isolates external vendors behind clean interfaces to prevent lock-in and surprise costs.',
  },
  {
    number: '04',
    title: 'Honest Interfaces & Measured Performance',
    detail:
      'We prioritize readable typography, fast loading, accessible keyboard controls, and clear labeling—never inflating capabilities with fabricated metrics or decorative clutter.',
  },
];

export const DRAFT_ENGAGEMENT_MODELS: DraftEngagementModel[] = [
  {
    id: 'model-project',
    name: 'Scoped Engineering Build',
    audience: 'Custom web platforms, portals, and workflow architecture',
    structure: 'Defined milestone delivery — commercial pricing under review',
    highlights: [
      'Technical specification & architecture blueprint before build',
      'Responsive TypeScript & Next.js implementation',
      'QA testing, accessibility checks & clean code handover',
    ],
    statusLabel: 'Draft Structure · Pricing TBD',
  },
  {
    id: 'model-product',
    name: 'Product Licensing & White-Label',
    audience: 'Clinics, commerce teams, and vertical software adopters',
    structure: 'Planned software access tiers — rates not yet finalized',
    highlights: [
      'Prepared for future free and paid product access tiers',
      'Optional custom branding and workspace configuration',
      'Dedicated onboarding and documentation support',
    ],
    statusLabel: 'Draft Structure · Pricing TBD',
  },
  {
    id: 'model-retainer',
    name: 'Ongoing Engineering & Automation Support',
    audience: 'Teams expanding integrations, CMS modules, and internal tools',
    structure: 'Future subscription / retainer model — terms pending',
    highlights: [
      'Incremental feature delivery on a shared roadmap',
      'Security maintenance and dependency auditing',
      'Integration onboarding as new third-party APIs are approved',
    ],
    statusLabel: 'Draft Structure · Pricing TBD',
  },
];

export const DRAFT_CASE_STUDY_SLOTS: DraftCaseStudySlot[] = [
  {
    id: 'slot-commerce-platform',
    division: 'Software & Web Engineering',
    title: 'Modular Multi-Division Corporate & Portal Architecture',
    scopeSummary:
      'Draft portfolio slot prepared for verified client engineering case studies once public publication permissions are confirmed.',
    architectureNotes: [
      'Next.js App Router with separated public, client, and admin surfaces',
      'Structured content schema designed for incremental CMS management',
      'Accessible component library with keyboard and mobile verification',
    ],
    status: 'draft',
  },
  {
    id: 'slot-automation-workflow',
    division: 'AI & Business Automation',
    title: 'Event-Driven Messaging & Order Triage Pipeline',
    scopeSummary:
      'Draft portfolio slot reserved for documented automation deployments. Commercial client metrics will be added only after verified sign-off.',
    architectureNotes: [
      'Deterministic comment and inquiry classification rules',
      'Rate-limited webhook ingestion with server-side validation',
      'Provider-agnostic AI adapter layer ready for approved LLM engines',
    ],
    status: 'draft',
  },
  {
    id: 'slot-vertical-product',
    division: 'Digital Products',
    title: 'Browser-Native Clinical & Creative Software Tools',
    scopeSummary:
      'Internal product engineering showcase highlighting our Clinical Digital Eye Chart and Open Source 3D Studio architectures.',
    architectureNotes: [
      'Zero-install browser execution with deterministic rendering logic',
      'Calibrated optotype geometry and aspect-ratio canvas controls',
      'Unit-tested core calculation modules decoupled from UI views',
    ],
    status: 'draft',
  },
];

export const DRAFT_INSIGHTS: DraftInsightEntry[] = [
  {
    slug: 'provider-agnostic-ai-architecture',
    category: 'AI Architecture',
    title: 'Designing Provider-Agnostic AI Boundaries Before Turning On Paid APIs',
    summary:
      'Draft editorial outline explaining how to structure authentication, rate limits, and adapter interfaces so teams can choose between Gemini, OpenAI, Anthropic, or self-hosted models later.',
    readingScope: 'Draft Article Outline · Publication Pending',
    status: 'draft',
  },
  {
    slug: 'separating-demo-interfaces-from-live-commerce-apis',
    category: 'Commerce Engineering',
    title: 'Why Order-Risk Demos Should Stay Strictly Isolated From Live Merchant APIs',
    summary:
      'Draft editorial outline covering transparent sample data design, merchant credential boundaries, and clean adapter patterns for courier integrations.',
    readingScope: 'Draft Article Outline · Publication Pending',
    status: 'draft',
  },
  {
    slug: 'editorial-web-architecture-for-software-companies',
    category: 'Web Engineering',
    title: 'Building Scalable Multi-Division Information Architecture in Next.js App Router',
    summary:
      'Draft editorial outline on separating reusable data contracts from page layouts so an admin CMS can progressively take over services, products, and legal documentation.',
    readingScope: 'Draft Article Outline · Publication Pending',
    status: 'draft',
  },
];
