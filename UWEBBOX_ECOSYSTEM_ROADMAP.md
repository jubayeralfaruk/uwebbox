# UWebBox Ecosystem, Ad-Landing & Conversion Roadmap

> **Goal:** Transform `uwebbox.com` from a developer-note / draft-heavy showcase into a crisp, high-conversion software & automation ecosystem optimized for Facebook Ads, live product demos, and direct consultation / serial booking—while preserving 100% of Phase 1 SEO (`https://uwebbox.com`, `support@uwebbox.com`, JSON-LD, Light/Dark theme with Light default) and all unit tests.

---

## Phase 1 — Routing, URL Hierarchy & Permanent Redirects
- [x] **Permanent 308/301 Redirects (`next.config.ts`)** so legacy URLs & shortlinks never break SEO or ad campaigns:
  - `/products/eye-chart` & `/software/eye-chart` → `/eye-chart`
  - `/products/3d-studio` & `/3d-animation` → `/software/3d-animation`
  - `/ar-vr-environment` → `/software/ar-vr-environment`
  - `/services/web-commerce` → `/services/software-engineering`
- [x] **Primary Product & Demo Hierarchy:**
  - `/products` — Product catalog where **UWebBox Business & E-Commerce Software (`/software`)** appears **#1**, followed by **Clinical Digital Eye Chart (`/eye-chart`)**, **3D Animation Studio (`/software/3d-animation`)**, and **AR/VR Environment (`/software/ar-vr-environment` — Coming Soon)**.
  - `/software` — Flagship **UWebBox Website & Business Software Ecosystem Hub**: highlights complete Next.js business/e-commerce platform (with included Meta Pixel + Server-Side CAPI, Fraud & Return-Risk Protection, Courier Delivery APIs for Steadfast/Pathao/RedX/Paperfly, AI Voice Calling, and Meta Comment-to-Inbox/WhatsApp automation) + nested demo cards + Demo/Serial Booking form.
  - `/software/3d-animation` — Dedicated interactive 3D Animation & Product Showcase Studio demo + booking CTA.
  - `/software/ar-vr-environment` — Clean "Coming Soon / Early Access" spatial & AR/VR showroom preview + consultation booking CTA.
  - `/eye-chart` — Standalone shortlink landing page for **UWebBox Clinical Digital Eye Chart** (ideal for direct Facebook ads targeting clinics & optometrists).

---

## Phase 2 — Individual Ad-Ready Service Landing Pages (Plus Unified Ecosystem)
Every core service works **both** as an individual Facebook Ad landing page and as part of the unified UWebBox Website Ecosystem:
- [x] **Next.js Website & E-Commerce Development (`/services/software-engineering`)**
  - Modern Next.js App Router (SSR / ISR / Edge speed, Core Web Vitals, Google Technical SEO, custom Admin & Client Portals, MongoDB/Node API backend).
  - **Exclusive Website-Buyer Benefit:** Meta Pixel + Server-Side CAPI tracking is **included automatically** with UWebBox websites (NOT sold as a separate standalone Pixel setup service).
- [x] **Meta AI Comment, Messenger & WhatsApp Automation (`/services/ai-automation`)**
  - Auto-hide spam, negative, or competitor-poaching comments via Meta API.
  - Convert post comments directly into Messenger inbox chats, collect customer phone/WhatsApp numbers, and confirm orders automatically.
  - Includes interactive workflow simulator + Demo / Booking CTA.
- [x] **AI Voice Calling & Order Confirmation (`/services/ai-calling`)**
  - Dedicated ad-ready landing page for automated AI voice calls: COD order confirmation, lead follow-up, and CRM/order-sheet status updates.
- [x] **Fraud Tracking & Courier Delivery API Integration (`/services/fraud-tracking` & `/services/commerce-intelligence`)**
  - Repositioned as a **premium integrated software capability & merchant service** (available individually via merchant integration or built right into UWebBox websites) with automated Steadfast, Pathao, RedX & Paperfly parcel booking—removing confusing fake-number error clutter from the Home page.

---

## Phase 3 — Eliminate "Draft / Demo / Code-Note" Clutter Across All Pages
- [x] Remove `<DraftNotice />` banners from all public pages (`/about`, `/services`, `/products`, `/developers`, `/privacy`, `/terms`, service detail pages).
- [x] Remove developer/internal jargon (`Draft Scope`, `Demo Only`, `Live AI Inactive`, `CourierRiskProvider`, internal file paths) from customer-facing copy.
- [x] Hide unfinished placeholder pages (`/pricing`, `/work`, `/insights`, `/ai-lab`) from `Navbar`, Mobile Drawer, `HomeShowcase`, `SiteFooter`, and `sitemap.ts` (keep routes `noIndex: true` and clean if visited directly).

---

## Phase 4 — Streamlined High-Conversion Home Page & Booking Flow
- [x] Reduce `components/HomeShowcase.tsx` from 9 repetitive sections (742 lines) down to **5 focused, conversion-driven sections**:
  1. **Hero + Interactive Ecosystem Card (`HeroArchitectureCanvas`)** — Clear business headline + **"Book a Demo or Call"** CTA & **"Explore Software"** link.
  2. **Software & Live Demos (`/software` Hub Spotlight)** — Flagship Website Ecosystem first, plus Clinical Eye Chart, 3D Animation Studio, and AR/VR (Coming Soon).
  3. **Individual Services & Automation Solutions** — 4 ad-aligned service cards (Next.js Websites with included Pixel/CAPI, Meta Comment-to-Inbox & WhatsApp Automation, AI Voice Calling, Fraud Tracking & Courier API).
  4. **Why Next.js & UWebBox** — 4 clear business advantages (Instant Speed & Google SEO, Built-In Pixel + CAPI for Website Clients, Automated Order & Courier Operations, Full Security & Ownership).
  5. **Book a Demo / Consultation Serial (`ContactBriefForm`)** — Quick intent pills (`Book a Live Demo`, `Book Consultation / Serial`, `Get Custom Website Quote`) + form + direct email/WhatsApp desk.

---

## Phase 5 — Meta Pixel Tracking & Final Verification
- [x] Create `components/MetaPixel.tsx` supporting `NEXT_PUBLIC_META_PIXEL_ID` / `settings.metaPixelId` with automatic route `PageView` tracking and `trackPixelEvent('Lead' | 'Schedule')`.
- [x] Mount `MetaPixel` in `app/layout.tsx` and fire `Lead` / `Schedule` events on `ContactBriefForm` submission.
- [x] Update `app/sitemap.ts` with the new canonical routes (`/software`, `/software/3d-animation`, `/software/ar-vr-environment`, `/eye-chart`, `/services/ai-calling`, `/services/fraud-tracking`).
- [x] Run unit tests (`lib/*.test.ts`), `npx tsc --noEmit`, `npm run lint`, `npm run build`, and live browser inspection in both Light (default) and Dark modes across Desktop & Mobile.
