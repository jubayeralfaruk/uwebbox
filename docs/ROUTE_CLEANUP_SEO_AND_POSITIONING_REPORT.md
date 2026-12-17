# Route Cleanup, SEO 301 Redirects, and Forever Free (BYOK) Positioning Report

**Repository:** `C:\Projects\uwebbox` (`uwebbox.com`)  
**Date:** 2026-12-17  

---

## 1. Deleted Obsolete Routes, Components & Server Helpers

All imports and internal references were audited and updated prior to removal:

- **Obsolete App Routes Removed:**
  - `app/products/page.tsx` & `app/products/eye-chart/page.tsx` (`app/products/` folder)
  - `app/software/page.tsx` (`app/software/` folder)
  - `app/services/software-engineering/page.tsx`
  - `app/services/web-commerce/page.tsx`
  - `app/services/commerce-intelligence/page.tsx`
  - `app/services/ai-calling/page.tsx`
  - `app/ai-lab/page.tsx`
  - `app/developers/page.tsx`
  - `app/work/page.tsx`
  - `app/insights/page.tsx`
  - `app/portal/page.tsx`
- **Unused APIs, Components & Server Helpers Removed:**
  - `app/api/ai/think/route.ts`
  - `app/api/research/route.ts` & `app/api/research/[id]/route.ts`
  - `components/AiEngineeringLab.tsx`
  - `components/DraftNotice.tsx`
  - `lib/server/ai-provider.ts` & `lib/server/gemini.ts` (zero remaining importers)

---

## 2. HTTP 301 Permanent Redirects (`next.config.ts`)

Every legacy/indexed URL now returns `permanent: true` (HTTP 301) directly to its canonical destination without redirect chains:

| Legacy Path | Canonical Destination | Status |
| :--- | :--- | :--- |
| `/products` | `/services` | 301 |
| `/products/eye-chart` | `/eye-chart` | 301 |
| `/software/eye-chart` | `/eye-chart` | 301 |
| `/software` | `/web-development` | 301 |
| `/services/software-engineering` | `/web-development` | 301 |
| `/services/web-commerce` | `/web-development` | 301 |
| `/work` | `/web-development` | 301 |
| `/products/3d-studio`, `/3d-animation`, `/ar-vr-environment` | `/web-development` | 301 |
| `/services/commerce-intelligence` | `/services/fraud-tracking` | 301 |
| `/courier-check` | `/services/fraud-tracking` | 301 |
| `/services/ai-calling` | `/services/ai-automation` | 301 |
| `/ai-lab` | `/services/ai-automation` | 301 |
| `/developers` | `/services/ai-automation` | 301 |
| `/f-commerce` | `/services/ai-automation` | 301 |
| `/insights` | `/` | 301 |
| `/portal` | `https://app.uwebbox.com` | 301 |

---

## 3. Sitemap, Robots & Internal Link Audit

- **`app/sitemap.ts`:** Restricted strictly to the 12 active canonical URLs: `/`, `/services`, `/services/ai-automation`, `/services/fraud-tracking`, `/eye-chart`, `/web-development`, `/pricing`, `/about`, `/contact`, `/privacy`, `/terms`, `/data-deletion`.
- **`app/robots.ts`:** Removed deleted routes from `allow` and added `/web-development`, `/pricing`, and `/data-deletion`. Preserved `disallow: ['/admin-uwebbox', '/admin-uwebbox/', '/api/', '/portal']`.
- **Navigation & Content Catalogs:** Updated `components/Navbar.tsx`, `components/SiteFooter.tsx`, `lib/cms-content.ts`, `lib/ecosystem-catalog.ts`, `app/services/page.tsx`, and `app/services/fraud-tracking/page.tsx` so zero internal `<Link>` or `href` targets a deleted route.

---

## 4. "Forever Free (BYOK)" Positioning & `/web-development` Enhancements

- Removed all "7-Day Free Trial" copy from F-Commerce / general product sections across `HomeShowcase.tsx`, `PricingView.tsx`, `app/services/ai-automation/page.tsx`, `app/services/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`, `components/ContactBriefForm.tsx`, `lib/cms-content.ts`, and `lib/site-settings.ts`.
- Preserved the **7-Day Clinic Trial** (`IchartTrialForm.tsx`) exclusively inside `/eye-chart`.
- Added **Free Forever • BYOK** (`আজীবন ফ্রি • BYOK`) badges and bilingual (`en`/`bn`) messaging across `HomeShowcase.tsx`, `PricingView.tsx`, and `app/services/ai-automation/page.tsx`.
- Added a dedicated **Forever Free (BYOK) FAQ** section with JSON-LD `FAQPage` structured data on both `/pricing` and `/services/ai-automation`.
- Strengthened `app/web-development/page.tsx` and `components/WebDevelopmentView.tsx` to cover both Custom Web Apps and Custom Business Software (SaaS, ERP/POS, E-Commerce, Android TV apps), including a **"Built by UWebBox Engineering"** live proof block showcasing `app.uwebbox.com` and `/eye-chart`.

---

## 5. Verification

- **Unit Tests (`npx tsx --test lib/*.test.ts`):** 23/23 passed (0 failed).
- **Lint (`npm run lint`):** Passed with 0 errors.
- **Production Build (`npm run build`):** Passed with 0 errors (21/21 static pages generated).
