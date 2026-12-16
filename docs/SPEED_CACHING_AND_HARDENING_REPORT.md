# Speed, Edge Caching, and Security Hardening Report

**Date:** 2026-12-17  
**Application:** UWebBox Main Website (`https://uwebbox.com`)  
**Stack:** Next.js 15.5.29 + React 19 + Mongoose 9 + Vercel Edge/Serverless (Hobby Tier)

---

## 1. Non-Negotiable Product Rules Preserved
- Public marketing pages default to Light mode (configurable via Admin) and respect the shared `uwebbox_lang` (`en`/`bn`) cookie with strict language isolation.
- Preserved all existing routes, SEO metadata (`robots.ts`, `sitemap.ts`), Courier Checker, iChart lead flow, Website Build form, and `/admin-uwebbox`.

---

## 2. Vercel Region & Edge/Browser Cache Headers
- **`vercel.json`:** Pinned Serverless/Edge execution to Singapore (`"regions": ["sin1"]`) for minimal latency to Bangladesh.
- **`next.config.ts`:**
  - Enabled `compress: true` and `images: { formats: ['image/avif', 'image/webp'] }`.
  - Preserved strict security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`).
  - Added immutable long-term `Cache-Control: public, max-age=31536000, immutable` for `/_next/static/:path*` and `/assets/:path*`.
- **Public Read-Only API Routes (`Cache-Control: public, s-maxage=60, stale-while-revalidate=300`):**
  - `app/api/cms/route.ts` (public GET; admin GET & PATCH return `Cache-Control: no-store`).
  - `app/api/site-settings/route.ts` (GET; PATCH returns `Cache-Control: no-store`).
  - `app/api/services/route.ts` (GET; POST returns `Cache-Control: no-store`).

---

## 3. Heavy Asset Compression & Image Optimization

| Asset | Before | After | Reduction |
| :--- | :--- | :--- | :--- |
| `public/assets/aistudio/uwebbox_logo_bf0c87de.png` | 458,268 bytes (~447.5 KB) | 4,629 bytes (~4.5 KB) | **-99.0%** |
| `src/assets/images/uwebbox_commerce_automation_1796413795536.jpg` | 638,234 bytes (~623.3 KB) | 61,941 bytes (~60.5 KB) | **-90.3%** |
| `src/assets/images/uwebbox_hero_studio_1796413795762.jpg` | 645,498 bytes (~630.4 KB) | 68,550 bytes (~66.9 KB) | **-89.4%** |
| `src/assets/images/uwebbox_vision_eyechart_1796413796930.jpg` | 618,063 bytes (~603.6 KB) | 71,765 bytes (~70.1 KB) | **-88.4%** |
| **Total Media Payload** | **2,360,063 bytes (~2.25 MB)** | **206,885 bytes (~202.0 KB)** | **-91.2%** |

- Updated `components/BrandLogo.tsx` with `sizes="40px"` and `priority={size === 'md'}` so only the primary navbar logo is prioritized.

---

## 4. Bundle Optimization & Admin Lazy Loading
- Created `components/AdminDashboardViewLazy.tsx` (`next/dynamic` with `ssr: false`) and wired it into `app/admin-uwebbox/page.tsx`, reducing `/admin-uwebbox` page chunk to **1.42 kB** (`104 kB` First Load JS).
- Verified `components/HomeShowcase.tsx` does not import heavy widgets (`AdminDashboardView`, `CourierCheckerTool`, `AiEngineeringLab`, `MetaAutomationSimulator`, `EyeChartTool`), keeping `/` at **14 kB** (`210 kB` First Load JS).

---

## 5. Public API Security & MongoDB Pooling Audit
- **MongoDB Serverless Pooling (`lib/server/mongodb.ts`):**
  - Global singleton connection promise (`globalForUWebBox.__uwebboxMongoBundlePromise`) with bounded `maxPoolSize: 10`, `minPoolSize: 1`, `serverSelectionTimeoutMS: 5000`, and `socketTimeoutMS: 20000`.
- **Public Write/Compute Hardening (`lib/server/auth.ts`, `app/api/**`):**
  - Added `parseSafeJsonBody(req, maxBytes)` enforcing `Content-Length` and raw byte size limits (`413 Payload Too Large` above 64 KB, or 8 KB on `courier-check` and `auth/login`) plus recursive `hasNoSqlOperators` rejection (`400`).
  - Added `verifyPublicSubmissionGuard(body, clientIp)` supporting honeypot (`website` / `_hp`) rejection and Cloudflare Turnstile verification (`TURNSTILE_SECRET_KEY` / `TURNSTILE_ENFORCE`) on `app/api/inquiries/route.ts`, `app/api/leads/ichart/route.ts`, and `app/api/leads/web-build/route.ts`.
  - Verified `app/api/auth/admin-setup/route.ts` fails closed (`403`/`409`) with an in-process mutex once `ADMIN_PASSCODE` or any admin user exists.
  - Note: Legacy `lib/auth-hardening.test.ts` references removed `/api/auth/register` route (auth now lives on `app.uwebbox.com`).

---

## 6. Verification Results
- **Unit Tests (`npx tsx --test lib/ambient-glow.test.ts lib/courier-risk.test.ts lib/ecosystem-catalog.test.ts lib/eyechart.test.ts lib/security.test.ts lib/site-settings.test.ts`):** `19` passed, `0` failed.
- **Lint (`npm run lint`):** Passed with **0 errors**.
- **Production Build (`npm run build` — Next.js 15.5.29):**
  - Compiled successfully in `36.2s`; `33/33` static/dynamic routes built cleanly.
  - Shared First Load JS: `103 kB` (`/` = `14 kB` / `210 kB` First Load JS, `/admin-uwebbox` = `1.42 kB` / `104 kB` First Load JS).
