# UWebBox (`uwebbox.com`) — Production Security, Performance, SEO & Bug Audit Report

**Repository:** `C:\Projects\uwebbox`  
**Audit Date:** 2026-12-22  
**Status:** All Critical, High, and Medium issues fixed and verified.

---

## 1. Executive Summary

A full-stack audit was conducted across all API routes (`app/api/**`), server utilities (`lib/server/**`), security schemas (`lib/security.ts`, `lib/cms-content.ts`, `lib/site-settings.ts`), Next.js configuration (`next.config.ts`), client components, caching/ISR configuration, and SEO routes (`app/sitemap.ts`, `app/robots.ts`).

All identified issues were resolved directly in the codebase without altering business logic or existing features. Post-fix verification passed all 23 unit tests, ESLint, and Next.js 15 production build (`27/27` static/ISR pages generated with zero errors).

---

## 2. Security & API Route Findings & Fixes

### 2.1 Serverless MongoDB Connection Caching & Pool Exhaustion (High)
- **Location:** `lib/server/mongodb.ts` (`getMongoBundle`)
- **Issue:**
  1. `globalForUWebBox.__uwebboxMongoBundlePromise` cached the initial connection promise, but if `mongoose.connection.readyState` transitioned to `0` (disconnected) or `3` (disconnecting) after an idle period in Vercel serverless, `getMongoBundle()` returned `null` (falling back to the empty in-memory store) without clearing the stale cached promise.
  2. `minPoolSize: 1` and `maxPoolSize: 10` held idle connections open per warm serverless instance, increasing MongoDB Atlas connection usage under traffic spikes.
  3. Concurrent cold-start calls while `readyState === 2` (connecting) were not explicitly awaited via `mongoose.connection.asPromise()`.
- **Fix Applied:**
  - Updated `getMongoBundle()` to await `mongoose.connection.asPromise()` when `readyState === 2`.
  - Tuned Mongoose options to `maxPoolSize: 5`, `minPoolSize: 0`, and `maxIdleTimeMS: 30000`.
  - Cleared `globalForUWebBox.__uwebboxMongoBundlePromise` and attempted a clean reconnect whenever `readyState !== 1` instead of permanently failing over to memory.

### 2.2 Public Lead & Inquiry Endpoints Over-Permissive Rate Limiting (High)
- **Location:** `lib/server/auth.ts`, `app/api/inquiries/route.ts`, `app/api/leads/ichart/route.ts`, `app/api/leads/web-build/route.ts`
- **Issue:** Public submission endpoints (`POST /api/inquiries`, `POST /api/leads/ichart`, `POST /api/leads/web-build`) shared `getApiFirewall()` (60 requests per 60 seconds per IP). A single IP could trigger up to 120 SMTP emails or 60 Telegram alerts per minute.
- **Fix Applied:**
  - Added a dedicated `getLeadFirewall()` (`SlidingWindowFirewall(6, 5 * 60_000)` — 6 submissions per 5 minutes per IP) in `lib/server/auth.ts` and reset support in `resetSecurityRegistriesForTest()`.
  - Applied `getLeadFirewall()` with `Retry-After` headers to `POST /api/inquiries`, `POST /api/leads/ichart`, and `POST /api/leads/web-build`.

### 2.3 Missing Rate Limiting, Payload Size Limits & NoSQL Operator Checks on Lead/Admin Patch Routes (High)
- **Location:** `app/api/leads/ichart/[id]/route.ts`, `app/api/leads/web-build/[id]/route.ts`, `app/api/inquiries/[id]/route.ts`, `app/api/services/route.ts`, `app/api/services/[id]/route.ts`, `app/api/cms/route.ts`, `app/api/site-settings/route.ts`, `app/api/auth/admin-setup/route.ts`, `app/api/auth/status/route.ts`
- **Issue:**
  - `PATCH /api/leads/ichart/[id]` lacked rate limiting, `id` length validation, body size limits, and `hasNoSqlOperators` checks.
  - `PATCH /api/leads/web-build/[id]` lacked `id` length validation, body size limits, and `hasNoSqlOperators` checks.
  - Multiple `POST`/`PATCH` routes called `req.json()` directly without enforcing request byte-size limits.
  - `GET /api/auth/status` lacked rate limiting on unauthenticated requests that query `hasAnyAdminUser()`.
- **Fix Applied:**
  - Standardized JSON parsing across these routes using `parseSafeJsonBody(req, maxBytes)` (`8192` bytes for auth/leads/inquiries, `16384` for services, `32768` for site settings, `262144` for CMS), which enforces `Content-Length` + actual UTF-8 byte limits and rejects `$`-prefixed NoSQL operators and `__proto__`/`constructor`/`prototype` keys.
  - Added `getApiFirewall()` rate limiting to `PATCH /api/leads/ichart/[id]` and `GET /api/auth/status`, and enforced `id` length bounds (`<= 64`) on lead `PATCH` handlers.

### 2.4 Client IP Extraction & Proxy Header Trust Order (Medium)
- **Location:** `lib/server/auth.ts` (`extractClientIp`)
- **Issue:** `extractClientIp` read `x-forwarded-for` before `cf-connecting-ip` and `x-vercel-forwarded-for`, allowing spoofed `x-forwarded-for` prefixes if requests were not stripped upstream.
- **Fix Applied:** Prioritized `cf-connecting-ip` -> `x-vercel-forwarded-for` -> `x-forwarded-for` -> `x-real-ip`.

### 2.5 Protocol-Relative URLs in CMS Link Validation (Medium)
- **Location:** `lib/cms-content.ts` (`safeLinkSchema`)
- **Issue:** `safeLinkSchema` allowed any string starting with `/`, which permitted protocol-relative URLs like `//evil.com`.
- **Fix Applied:** Updated `safeLinkSchema` to require `(v.startsWith('/') && !v.startsWith('//'))` for relative paths.

### 2.6 Preference Cookie `Secure` Attribute & Host-Only Cleanup (Low)
- **Location:** `components/ThemeProvider.tsx`, `lib/i18n.tsx`
- **Issue:** `uwebbox_theme` and `uwebbox_lang` cookies omitted the `Secure` attribute on HTTPS origins, and `ThemeProvider` did not clear legacy host-only `uwebbox_theme` cookies when writing the `.uwebbox.com` cross-subdomain cookie.
- **Fix Applied:** Added `; Secure` when `window.location.protocol === 'https:'` in both `ThemeProvider.tsx` and `lib/i18n.tsx`, and cleared host-only `uwebbox_theme` cookies on `uwebbox.com` / `*.uwebbox.com`.

### 2.7 Audited & Verified Secure (No Changes Required)
- **Password Hashing & Admin Auth (`lib/server/auth.ts`, `app/api/auth/login/route.ts`):** Uses `bcryptjs` (cost 12), HS256 JWT (`uwebbox-auth` issuer, 12h expiry, `JWT_SECRET` required in production), timing-safe SHA-256 comparison for env-admin credentials, and fail-closed behavior if `ADMIN_PASSCODE` is set without `ADMIN_EMAIL`.
- **Google OAuth (`lib/server/auth.ts`):** Strictly verifies RS256 signatures against Google JWKS (`iss`, `aud`, `exp`, `email_verified === true`) and blocks admin privilege escalation or silent password-account linking.
- **XSS & Secret Exposure:** No `NEXT_PUBLIC_` secrets exposed; `GoogleAnalytics.tsx` and `MetaPixel.tsx` strictly regex-validate IDs before script injection; `app/layout.tsx` uses `serializeSafeJsonLd`; `mailer.ts` and `telegram.ts` escape HTML entities (`escapeEmailHtml`, `escapeTelegramHtml`).

---

## 3. Performance, Caching & SEO Findings & Fixes

### 3.1 Homepage LCP Delay & Unnecessary `motion/react` Bundle on Critical Path (High)
- **Location:** `components/HomeShowcase.tsx`, `components/HeroArchitectureCanvas.tsx`
- **Issue:**
  - `HomeShowcase.tsx` wrapped the above-the-fold Hero `<h1>` and CTA inside `<motion.div initial={{ opacity: 0, y: 10 }}>`, hiding the LCP element at `opacity: 0` until JS hydrated and `motion/react` executed.
  - Both `HomeShowcase.tsx` and `HeroArchitectureCanvas.tsx` imported `motion/react` solely for minor fade-in transitions, adding unnecessary JS payload to `/` on mobile and Bangladesh 3G/4G networks.
- **Fix Applied:** Removed `motion/react` from `HomeShowcase.tsx` and `HeroArchitectureCanvas.tsx`, rendering the hero immediately at `opacity: 1` with standard `<div>` elements and CSS transitions.

### 3.2 `force-dynamic` Blocking Edge/ISR Caching on Public & SEO Routes (High)
- **Location:** `app/page.tsx`, `app/services/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`, `app/sitemap.ts`, `app/robots.ts`
- **Issue:** All of these public/SEO routes used `export const dynamic = 'force-dynamic'`, forcing a fresh Vercel Serverless execution and MongoDB Atlas roundtrip on every request and preventing Edge/CDN caching (`Cache-Control: private, no-store`). Meanwhile, `PATCH /api/cms` and `PATCH /api/site-settings` already invoke `revalidatePath('/', 'layout')`.
- **Fix Applied:**
  - Replaced `export const dynamic = 'force-dynamic'` with `export const revalidate = 60` on `app/page.tsx`, `app/services/page.tsx`, `app/about/page.tsx`, and `app/contact/page.tsx`.
  - Replaced `export const dynamic = 'force-dynamic'` with `export const revalidate = 3600` on `app/sitemap.ts` and `app/robots.ts`.
  - Preserved `force-dynamic` on `app/admin-uwebbox/page.tsx`.

### 3.3 Internal Links, Sitemap, Robots, i18n & Theme Verification (Verified)
- **Internal Links & SEO URLs:** Audited all 12 internal routes (`/`, `/about`, `/contact`, `/data-deletion`, `/eye-chart`, `/pricing`, `/privacy`, `/services`, `/services/ai-automation`, `/services/fraud-tracking`, `/terms`, `/web-development`). Every route has a corresponding `app/**/page.tsx` and is present in `app/sitemap.ts` and `app/robots.ts`. Legacy URLs in `next.config.ts` have `301` permanent redirects configured.
- **Language & Theme Isolation:** Verified `uwebbox_lang` (`en`/`bn`) isolation in `lib/i18n.tsx` and `app/layout.tsx` hydration script, and confirmed Light-mode default (`defaultTheme: 'light'`) across public pages.

---

## 4. Verification Results

- **Unit Tests (`npx --yes tsx --test lib/*.test.ts`):** `23/23` passed (`0` failed).
- **Linter (`npm run lint`):** Passed with `0` errors.
- **Production Build (`npm run build`):** Passed (`next build` compiled cleanly, `27/27` static/ISR routes generated; `/`, `/about`, `/contact`, `/services` show `Revalidate: 1m`; `/sitemap.xml` and `/robots.txt` show `Revalidate: 1h`).

---

## 5. Manual Steps Required on Vercel & Cloudflare

1. **Vercel Environment Variables:**
   - Ensure `JWT_SECRET` (16+ random characters), `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSCODE` are set in Vercel Project Settings -> Environment Variables for `uwebbox`.
   - To enable Cloudflare Turnstile bot protection on public lead/contact forms (`/api/inquiries`, `/api/leads/ichart`, `/api/leads/web-build`), set `TURNSTILE_SECRET_KEY` and `TURNSTILE_ENFORCE=true` (and `NEXT_PUBLIC_TURNSTILE_SITE_KEY` if rendering the widget).
   - Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and optionally `TELEGRAM_BOT_TOKEN` / `TELEGRAM_ADMIN_CHAT_ID` for lead notifications.
2. **Cloudflare Edge & WAF (Recommended for Bangladesh & Global Traffic):**
   - Enable **Cloudflare WAF Rate Limiting** rules on `/api/auth/login`, `/api/inquiries`, `/api/leads/*`, and `/api/courier-check` at the edge so distributed bot floods are blocked before reaching Vercel Serverless Functions (since in-memory `SlidingWindowFirewall` is per-Lambda instance).
   - Ensure Cloudflare **SSL/TLS** is set to **Full (Strict)** and **Always Use HTTPS** is enabled.
   - Do **not** enable Cloudflare "Cache Everything" on `/api/*` or `/admin-uwebbox*`; let Next.js ISR/API `Cache-Control` headers govern caching.
