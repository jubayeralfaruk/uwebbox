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
    kicker: 'Workflow Orchestration · Messaging · Voice Systems',
    summary:
      'Structured automation systems for customer messaging, comment moderation, lead routing, and voice-assisted workflows—designed around explicit guardrails and provider-agnostic AI architecture.',
    focusAreas: [
      'Meta Graph comment moderation & Messenger inbox routing',
      'Rule-based and AI-assisted lead qualification workflows',
      'Voice confirmation and direct notification pipelines',
      'Provider-agnostic LLM & webhook orchestration boundaries',
    ],
    status: 'draft',
    statusLabel: 'Strategic Division · Scope Configurable',
  },
  {
    id: 'software-engineering',
    number: '02',
    name: 'Software & Web Engineering',
    shortName: 'Software Engineering',
    href: '/services/software-engineering',
    kicker: 'Full-Stack Web · API Architecture · Internal Systems',
    summary:
      'Production Next.js, React, TypeScript, and Node.js applications built with clean data modeling, server-side security boundaries, and maintainable deployment foundations.',
    focusAreas: [
      'Next.js App Router & TypeScript web platforms',
      'Custom REST API backends, authentication & access control',
      'Database design, CMS foundations & admin workspaces',
      'Performance, technical SEO & accessibility engineering',
    ],
    status: 'draft',
    statusLabel: 'Strategic Division · Scope Configurable',
  },
  {
    id: 'commerce-intelligence',
    number: '03',
    name: 'Commerce Intelligence',
    shortName: 'Commerce Intelligence',
    href: '/services/commerce-intelligence',
    kicker: 'Order Risk Tooling · Storefront Telemetry · Logistics APIs',
    summary:
      'Commerce-focused engineering for storefront telemetry, conversion tracking architectures, courier workflow integration patterns, and cash-on-delivery risk evaluation demos.',
    focusAreas: [
      'Server-side conversion tracking architecture (Meta Pixel / CAPI)',
      'Order verification & COD risk screening workflows (Demo active)',
      'Merchant courier connector boundaries (future live integration)',
      'Storefront checkout speed & operational dashboards',
    ],
    status: 'demo',
    statusLabel: 'Interactive Demo Available · Live APIs Deferred',
  },
  {
    id: 'digital-products',
    number: '04',
    name: 'Digital Products',
    shortName: 'Digital Products',
    href: '/products',
    kicker: 'Proprietary Software · Vertical Applications',
    summary:
      'Focused standalone software built directly by UWebBox, including our browser-based Clinical Digital Eye Chart and interactive 3D Studio workspace.',
    focusAreas: [
      'UWebBox Clinical Digital Eye Chart (browser optometry suite)',
      'UWebBox 3D Model & Video Studio (interactive showcase tool)',
      'Modular client workspace & future subscription readiness',
    ],
    status: 'active',
    statusLabel: 'Interactive Products Available',
  },
  {
    id: 'developer-resources',
    number: '05',
    name: 'Developer Resources & Open Source',
    shortName: 'Developers',
    href: '/developers',
    kicker: 'Open Source Projects · Architecture Guides · Integration Contracts',
    summary:
      'Public engineering resources, open-source community tools, integration contract drafts, and technical architecture documentation maintained by UWebBox.',
    focusAreas: [
      'Open Source 3D Studio community deployment & browser preview',
      'Clean API integration contract outlines for future SDKs',
      'Security, accessibility & Next.js engineering standards',
    ],
    status: 'draft',
    statusLabel: 'Open Source Active · Docs Expanding',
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
    id: 'prod-eye-chart',
    slug: 'eye-chart',
    name: 'UWebBox Clinical Digital Eye Chart',
    category: 'Healthcare & Optometry Software',
    division: 'digital-products',
    shortDescription:
      'Browser-based visual acuity chart supporting Snellen, Tumbling E, and Landolt C optotypes with distance calibration.',
    description:
      'Built directly by UWebBox for optometry demonstrations, screening setups, and future white-label clinical deployments. Runs entirely in the browser with randomized optotype rows and calibrated acuity progression from 20/200 to 20/15.',
    features: [
      'Snellen, Tumbling E, and Landolt C optotype modes',
      'Adjustable testing distance and screen scale controls',
      'Instant row randomization to prevent memorization',
      'Zero external API dependency — runs locally in browser',
    ],
    platformCompatibility: [
      'Modern desktop browsers (Chrome, Edge, Safari, Firefox)',
      'Tablet and external clinic display screens',
    ],
    pricingModel: 'Commercial licensing details pending confirmation',
    licenseType: 'Proprietary software (licensing tiers in draft)',
    availability: 'Interactive web edition live on UWebBox',
    documentationHref: '/developers',
    productHref: '/products/eye-chart',
    supportNote: 'Direct technical inquiries handled through UWebBox Contact.',
    seo: {
      title: 'Clinical Digital Eye Chart — Optometry Vision Software',
      description:
        'Browser-based Snellen, Tumbling E, and Landolt C digital eye chart engineered by UWebBox.',
    },
    status: 'active',
  },
  {
    id: 'prod-3d-studio',
    slug: '3d-studio',
    name: 'UWebBox Open Source 3D Studio',
    category: 'Open Source Creative Tooling',
    division: 'developer-resources',
    shortDescription:
      'Browser-native 3D model turntable and promotional clip workspace built as an open-source community tool.',
    description:
      'An interactive browser studio for previewing 3D showcase compositions across 16:9 and 9:16 aspect ratios with camera orbit and lighting controls, paired with a dedicated open-source subdomain deployment.',
    features: [
      'Zero-install browser canvas studio preview',
      '16:9 widescreen and 9:16 vertical aspect framing',
      'Interactive camera motion presets, PNG frame snapshot & JSON scene export',
      'Community-accessible open source project structure',
    ],
    platformCompatibility: [
      'Modern desktop browsers with HTML5 Canvas support',
      'Embedded browser workspace (optional standalone subdomain ready)',
    ],
    pricingModel: 'Free · Open Source community access',
    licenseType: 'Open Source',
    availability: 'Browser preview available now',
    documentationHref: '/developers',
    productHref: '/products/3d-studio',
    supportNote: 'Community tool maintained by UWebBox engineering.',
    seo: {
      title: 'Open Source 3D Studio — Browser Showcase Tool',
      description:
        'Explore the UWebBox Open Source 3D Studio for interactive browser 3D scenes and video clips.',
    },
    status: 'active',
  },
  {
    id: 'prod-fraud-demo',
    slug: 'commerce-intelligence',
    name: 'Courier Risk Evaluation Demo',
    category: 'Commerce Intelligence Demonstration',
    division: 'commerce-intelligence',
    shortDescription:
      'Interactive demonstration illustrating how cross-courier parcel ratios and risk summaries can be presented to merchants.',
    description:
      'Strictly a demonstration powered by predefined fictional phone numbers and sample records. No live courier APIs, third-party fraud services, or real customer histories are queried.',
    features: [
      'Predefined fictional phone numbers and sample courier tables',
      'Illustrative order history timeline and risk classification summary',
      'Clean provider interface boundary for future live integrations',
    ],
    platformCompatibility: ['Web browser interface', 'Typed JSON API contract'],
    pricingModel: 'Demonstration only — no commercial plan active yet',
    licenseType: 'Demo preview',
    availability: 'Interactive Demo (Fictional Sample Data)',
    documentationHref: '/developers',
    productHref: '/services/commerce-intelligence',
    supportNote: 'Illustrative sample interface only; no live customer lookup.',
    seo: {
      title: 'Courier Risk Evaluation Demo',
      description:
        'Interactive demonstration of cross-courier delivery risk reporting using fictional sample data.',
    },
    status: 'demo',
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
