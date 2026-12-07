# UWebBox — Phase 0: Complete Email, Domain & SEO Readiness Audit

**Audit Date:** 2026-12-08  
**Workspace Root:** `c:\Projects\uwebbox`  
**Mode:** Read-only technical audit (no application source, environment, DNS, Git, or database modifications performed)  
**Confirmed Target Identity:**
- **Brand Name:** `UWebBox`
- **Primary Domain:** `https://uwebbox.com`
- **Primary Intended Business Email:** `support@uwebbox.com`
- **Alternative Contact Email:** `uwebboxx@gmail.com`

---

## Executive Summary

The local UWebBox Next.js App Router codebase compiles and runs cleanly (`npm run build` passed across all 14 static/dynamic route groups and `http://localhost:3000` returned HTTP `200`), **however it is not ready for production email or primary-domain SEO**:

1. **Live Domain Returns Vercel `404: NOT_FOUND` (`Critical`):** `https://uwebbox.com`, `https://uwebbox.com/robots.txt`, and `https://uwebbox.com/sitemap.xml` all return HTTP `404` with `X-Vercel-Error: NOT_FOUND` (`Server: Vercel`), and `https://www.uwebbox.com` fails TLS negotiation.
2. **Primary Canonical Domain & Email Mismatch (`Critical`):** The codebase systematically uses `https://uwebboxx.com` (which has **no DNS resolution**) and `support@uwebboxx.com` across `lib/site-settings.ts`, `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`, and all 18 route metadata `canonical` definitions instead of `https://uwebbox.com` and `support@uwebbox.com`.
3. **Email Infrastructure Is Only Partially Wired (`High`):** `lib/server/mailer.ts` provides basic SMTP transport via `nodemailer`, **no email provider or DNS MX/SPF/DKIM/DMARC records exist for `uwebbox.com`**, `POST /api/inquiries` does **not** notify UWebBox staff (`support@uwebbox.com`), and password auth lacks email verification and password reset flows.
4. **Technical SEO & Asset Gaps (`High` / `Medium`):** All 19 pages force SSR (`force-dynamic`), page-level Open Graph/Twitter metadata is missing on subpages, `FAQPage` JSON-LD is injected globally even on pages without visible FAQs, draft/login pages (`/work`, `/pricing`, `/insights`, `/portal`, `/services/web-commerce`) are included in `sitemap.ts`, and `app/globals.css` ignores the 3 Google Fonts loaded in `app/layout.tsx`.

---

## A. Project and Git State

### A.1 Workspace & Stack Verification
- **Result:** `VERIFIED` | **Severity:** `Low`
- **Exact File Path:** [package.json](file:///c:/Projects/uwebbox/package.json), [next.config.ts](file:///c:/Projects/uwebbox/next.config.ts), [tsconfig.json](file:///c:/Projects/uwebbox/tsconfig.json)
- **Evidence:**
  - Active workspace root: `c:\Projects\uwebbox`
  - Framework: **Next.js** (`^15.4.9` in `package.json`; `15.5.29` installed), **React** `19.2.1`, **TypeScript** `5.9.3`, **Tailwind CSS** `4.1.11` (`@tailwindcss/postcss`)
  - Runtime & Package Managers: `node v24.22.1`, `npm 11.19.1`. Repository shipped with `bun.lock` (no `package-lock.json` originally); local `npm install` generated `package-lock.json` and `node_modules/`.
  - Key runtime dependencies: `mongoose` (`^9.13.2`), `nodemailer` (`^10.6.3`), `bcryptjs` (`^3.0.3`), `jsonwebtoken` (`^9.0.3`), `zod` (`^4.6.7`), `@google/genai` (`^3.7.0`), `motion` (`^12.23.24`), `lucide-react` (`^0.553.0`), `react-markdown` (`^10.1.0`).
  - Dev dependencies: `eslint` (`9.39.1`), `eslint-config-next` (`16.0.8`), `firebase-tools` (`^15.0.0`), `tw-animate-css` (`^1.4.0`).
- **Recommended Action:** Standardize on one package manager (`npm` with committed `package-lock.json`, or `bun` with `bun.lock`) and update `"name": "ai-studio-applet"` in [package.json](file:///c:/Projects/uwebbox/package.json#L2) to `"uwebbox"` during Phase 1.
- **Manual Access Required:** None.

### A.2 Git Branch, Remote & Working Tree
- **Result:** `VERIFIED` | **Severity:** `Low`
- **Exact File Path / URL:** `c:\Projects\uwebbox\.git`, `https://github.com/jubayeralfaruk/uwebbox.git`
- **Evidence:**
  - `git branch -vv`: `* main af36a38 [origin/main] Add UWebBox Next.js application`
  - `git status -sb`: `## main...origin/main` with `?? package-lock.json` (untracked, created locally by `npm install`).
  - `git log -n 5 --oneline`:
    - `af36a38 (HEAD -> main, origin/main) Add UWebBox Next.js application`
    - `fec731f first commit` (initial static Coming Soon `index.html`, `styles.css`, `script.js`, later moved/replaced in `af36a38`)
  - `git remote -v`: `origin https://github.com/jubayeralfaruk/uwebbox.git` (0 ahead / 0 behind local tracking ref `origin/main`; no remote fetch performed).
  - `.env` exists locally and is excluded by [.gitignore](file:///c:/Projects/uwebbox/.gitignore#L6) (`.env*`, `!.env.example`); contents were not read or exposed.
- **Recommended Action:** Keep `.env` untracked; decide whether to commit `package-lock.json` (recommended if deploying via `npm` on Vercel) after Phase 1 changes.
- **Manual Access Required:** None.

### A.3 `next.config.ts` Build & ESLint Config Conflicts
- **Result:** `ISSUE FOUND` | **Severity:** `Medium`
- **Exact File Path:** [next.config.ts](file:///c:/Projects/uwebbox/next.config.ts#L12-L47), [eslint.config.mjs](file:///c:/Projects/uwebbox/eslint.config.mjs), [.eslintrc.json](file:///c:/Projects/uwebbox/.eslintrc.json)
- **Evidence:**
  - `next.config.ts:47` sets `output: 'standalone'` (aimed at Docker/Cloud Run), which is unnecessary for standard Vercel Next.js deployments.
  - `next.config.ts:12-14` sets `eslint: { ignoreDuringBuilds: true }`, masking lint issues during `next build`.
  - Both flat config (`eslint.config.mjs` importing `eslint-config-next@16.0.8`) and legacy `.eslintrc.json` exist alongside `next@^15.4.9`.
- **Recommended Action:** Gate or remove `output: 'standalone'` for Vercel deployments, consolidate ESLint config, and align `eslint-config-next` with the installed Next.js major version.
- **Manual Access Required:** None for code; Vercel dashboard **Framework Preset** (`Next.js`) and **Output Directory** (default) require Vercel account access.

---

## B. Domain and Brand Consistency

### B.1 Complete Inventory of Domain, Email & Brand Occurrences

| Classification | File Path | Evidence | Purpose |
|---|---|---|---|
| **Active Setting (Default)** | [lib/site-settings.ts](file:///c:/Projects/uwebbox/lib/site-settings.ts#L43-L66) | `brandName: 'UWebBox'`, `legalBrandName: 'UWebBoxx'`, `supportEmail: 'support@uwebboxx.com'`, `secondaryEmail: 'uwebboxx@gmail.com'`, `openSource3dUrl: 'https://3d.uwebboxx.com'`, `canonicalUrl: 'https://uwebboxx.com'`, `socials.*` using `uwebboxx` | Central CMS defaults & fallback settings |
| **Active Fallback** | [lib/site-settings.ts](file:///c:/Projects/uwebbox/lib/site-settings.ts#L129-L205) | `sanitizeSiteUrl(..., fallback = 'https://uwebboxx.com')`, `buildSiteJsonLd` fallback `'https://uwebboxx.com'` | URL sanitization & JSON-LD `@id` / `logo` URLs |
| **Active Fallback** | [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L35-L55) | `APP_URL \|\| settings.seo.canonicalUrl` fallback `'https://uwebboxx.com'`; `applicationName` & `publisher` use `legalBrandName` | Global metadata & JSON-LD `<head>` injection |
| **Active Fallback** | [app/robots.ts](file:///c:/Projects/uwebbox/app/robots.ts#L9-L12), [app/sitemap.ts](file:///c:/Projects/uwebbox/app/sitemap.ts#L9-L12) | `sanitizeSiteUrl(settings.seo.canonicalUrl, 'https://uwebboxx.com')` | Dynamic `robots.txt` & `sitemap.xml` URL generation |
| **Active Hardcoded Route Canonical (18 pages)** | `app/*/page.tsx` (all public sub-routes listed in Section D) | `alternates: { canonical: 'https://uwebboxx.com/...' }` | Hardcoded canonical URL ignoring `settings.seo.canonicalUrl` and pointing to `uwebboxx.com` |
| **Active UI Default** | [components/AdminDashboardView.tsx](file:///c:/Projects/uwebbox/components/AdminDashboardView.tsx#L72) | `useState('support@uwebboxx.com')` | Default login input email in Admin console |
| **Active UI Display** | [components/SiteFooter.tsx](file:///c:/Projects/uwebbox/components/SiteFooter.tsx#L41-L222), [app/about/page.tsx](file:///c:/Projects/uwebbox/app/about/page.tsx#L59), [app/privacy/page.tsx](file:///c:/Projects/uwebbox/app/privacy/page.tsx#L35), [app/terms/page.tsx](file:///c:/Projects/uwebbox/app/terms/page.tsx#L35) | Renders `{settings.brandName} ({settings.legalBrandName})`, `{settings.supportEmail}`, `{settings.secondaryEmail}`, `{settings.openSource3dUrl}` | Footer, legal pages, company profile, contact desk |
| **Database Schema / Fallback** | [lib/server/mongodb.ts](file:///c:/Projects/uwebbox/lib/server/mongodb.ts#L67-L751) | `legalBrandName`, `alternateBrandNames` fields + `tanvir@dhakaretail.example` in-memory seed inquiry | Persistence layer & memory-store seed |
| **Documentation / Config Template** | [.env.example](file:///c:/Projects/uwebbox/.env.example#L35) | `SMTP_FROM="UWebBox <noreply@uwebbox.com>"` | Only template reference currently using `@uwebbox.com` |
| **Documentation / Manifest** | [metadata.json](file:///c:/Projects/uwebbox/metadata.json#L2-L3) | `"name": "UWebBox — Software Engineering & Commerce Automation"` | AI Studio app metadata |
| **Test Fixtures** | [lib/site-settings.test.ts](file:///c:/Projects/uwebbox/lib/site-settings.test.ts#L13-L52), [lib/auth-hardening.test.ts](file:///c:/Projects/uwebbox/lib/auth-hardening.test.ts#L116-L545), [lib/security.test.ts](file:///c:/Projects/uwebbox/lib/security.test.ts#L13-L42) | Uses `uwebboxx.com`, `support@uwebboxx.com`, `founder@uwebboxx.com`, `founder@uwebbox.com`, `3d.uwebboxx.com`, `legalName: 'UWebBoxx'` | Unit test assertions |
| **Obsolete Reference** | [public/assets/aistudio/index_67d25e13.html](file:///c:/Projects/uwebbox/public/assets/aistudio/index_67d25e13.html#L75) | `<a class="footer__link" href="mailto:hello@uwebbox.com">hello@uwebbox.com</a>` | Leftover static Coming Soon HTML exposed publicly under `/assets/aistudio/` |
| **Obsolete Archive** | `.aistudio/artifacts/brain/5616da24-68b5-45fc-8a50-c3f4c7843e05/.system_generated/logs/media/step_705_media_0.html` | Copy of Coming Soon HTML with `hello@uwebbox.com` | Historical AI Studio artifact inside repo |

### B.2 Domain Mismatch (`uwebboxx.com` vs `uwebbox.com`)
- **Result:** `ISSUE FOUND` | **Severity:** `Critical`
- **Exact File Path:** [lib/site-settings.ts](file:///c:/Projects/uwebbox/lib/site-settings.ts#L52-L129), [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L37-L41), [app/robots.ts](file:///c:/Projects/uwebbox/app/robots.ts#L11), [app/sitemap.ts](file:///c:/Projects/uwebbox/app/sitemap.ts#L11), all 18 `app/**/page.tsx` canonicals
- **Evidence:** All canonical URLs, `openSource3dUrl` (`https://3d.uwebboxx.com`), and `supportEmail` (`support@uwebboxx.com`) default to `uwebboxx.com`. External DNS check confirms `uwebboxx.com` has **no DNS records**, whereas `uwebbox.com` resolves on Vercel DNS.
- **Recommended Action:** In Phase 1, switch all defaults, fallbacks, canonicals, JSON-LD IDs, and `supportEmail` to `https://uwebbox.com` and `support@uwebbox.com` (keeping `uwebboxx@gmail.com` as `secondaryEmail` if desired, and confirming whether `3d.uwebbox.com` or `3d.uwebboxx.com` is active).
- **Manual Access Required:** Confirm domain ownership/use of `3d.uwebbox.com` and social handles.

### B.3 `legalBrandName` and `alternateBrandNames` Inconsistencies
- **Result:** `ISSUE FOUND` | **Severity:** `High`
- **Exact File Path:** [lib/site-settings.ts](file:///c:/Projects/uwebbox/lib/site-settings.ts#L43-L95), [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L51-L55), [components/SiteFooter.tsx](file:///c:/Projects/uwebbox/components/SiteFooter.tsx#L222), [app/about/page.tsx](file:///c:/Projects/uwebbox/app/about/page.tsx#L59), [app/privacy/page.tsx](file:///c:/Projects/uwebbox/app/privacy/page.tsx#L35), [app/terms/page.tsx](file:///c:/Projects/uwebbox/app/terms/page.tsx#L35)
- **Evidence:**
  - `brandName` is `'UWebBox'`, while `legalBrandName` is hardcoded as `'UWebBoxx'` (`lib/site-settings.ts:44`) without confirmation that `'UWebBoxx'` is the registered legal entity name.
  - Because `SiteFooter.tsx`, `about/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`, `applicationName`, `publisher`, and JSON-LD `Organization.legalName` display `UWebBox (UWebBoxx)`, users and search engines see a conflicting double-`x` legal identity alongside `UWebBox`.
  - `alternateBrandNames` includes `'UWebBoxx'`, `'Web Box'`, `'WebBox'`, `'U Web Box'`, `'Web Box IT'`, `'Web Box Software'`, `'ওয়েব বক্স'`, `'ইউ ওয়েব বক্স'`. While useful for disambiguation, treating unverified variants (`Web Box IT`, `UWebBoxx`) as `legalName` or `publisher` risks brand entity confusion.
  - Additionally, [BrandLogo.tsx](file:///c:/Projects/uwebbox/components/BrandLogo.tsx#L44-L62) renders an image with `alt="U"` next to text `"WebBox"`, which visually forms `UWebBox` but reads as `"U"` + `"WebBox"` in non-link contexts.
- **Recommended Action:** Confirm the actual legal business name with the owner before Phase 1; decouple `legalName` from unverified aliases if legal registration is pending.
- **Manual Access Required:** Business owner confirmation of legal entity name and official social profile URLs (`facebook.com/uwebboxx`, `instagram.com/uwebboxx`, `youtube.com/@uwebboxx`, `t.me/uwebboxx`).

---

## C. Email Infrastructure Readiness Report

### C.1 Existing Email Functionality
- **Result:** `VERIFIED` (code exists) / `NOT CONFIGURED` (provider & DNS) | **Severity:** `High`
- **Exact File Path:** [lib/server/mailer.ts](file:///c:/Projects/uwebbox/lib/server/mailer.ts), [app/api/inquiries/route.ts](file:///c:/Projects/uwebbox/app/api/inquiries/route.ts#L54-L65), [app/api/auth/register/route.ts](file:///c:/Projects/uwebbox/app/api/auth/register/route.ts#L61-L72), [app/api/auth/status/route.ts](file:///c:/Projects/uwebbox/app/api/auth/status/route.ts#L35)
- **Evidence:**
  - `lib/server/mailer.ts` implements `isSmtpConfigured()` and `sendTransactionalEmail({ to, subject, text })` using `nodemailer` (`^10.6.3`). It creates a per-call SMTP transporter (`secure: port === 465`) when `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are non-empty; otherwise returns `{ sent: false, mode: 'unconfigured' }`.
  - `POST /api/inquiries` calls `sendTransactionalEmail` to send an auto-reply **to the submitter** (`to: parsed.data.email`) and persists `emailDispatched: boolean`.
  - `POST /api/auth/register` calls `sendTransactionalEmail` to send a plain-text welcome email to the newly registered client (`to: user.email`) and returns `emailSent: boolean`.
  - `GET /api/auth/status` (admin-authenticated) reports `smtpConfigured: isSmtpConfigured()`.
  - `ContactBriefForm.tsx` and `SiteFooter.tsx` render `mailto:` links for `settings.supportEmail` and `settings.secondaryEmail`.

### C.2 Missing Email Functionality & Gaps
- **Result:** `ISSUE FOUND` | **Severity:** `High`
- **Exact File Path:** [app/api/inquiries/route.ts](file:///c:/Projects/uwebbox/app/api/inquiries/route.ts#L54-L65), [app/api/auth/register/route.ts](file:///c:/Projects/uwebbox/app/api/auth/register/route.ts#L51-L72), [lib/server/mailer.ts](file:///c:/Projects/uwebbox/lib/server/mailer.ts#L16-L44)
- **Evidence:**
  1. **No Admin/Support Inquiry Alert:** Although `.env.example:30` claims `"SMTP for verification emails & client inquiry alerts"`, `POST /api/inquiries` **never sends a notification email to `support@uwebbox.com`** (or `ADMIN_EMAIL`). Inquiries are only stored in MongoDB/in-memory store; if no admin checks the dashboard, incoming leads go unnoticed.
  2. **No Email Verification Flow:** `POST /api/auth/register` hardcodes `emailVerified: false` (`route.ts:58`) and immediately issues an active JWT session without any verification token, `/api/auth/verify-email` route, or resend-verification endpoint.
  3. **No Password Reset Flow:** There is no `/api/auth/forgot-password`, `/api/auth/reset-password`, or UI flow in `ClientPortalView.tsx`.
  4. **Silent Failure Swallowing:** Both `inquiries/route.ts:62-64` and `register/route.ts:70-72` swallow SMTP exceptions (`catch { ... = false; }`) with zero server-side logging, making delivery failures invisible.
  5. **Plain-Text Only / Missing `replyTo`:** `sendTransactionalEmail` only accepts `text` (no `html` template, no `replyTo` header).
  6. **Wrong Default Email Target:** `settings.supportEmail` defaults to `support@uwebboxx.com` instead of `support@uwebbox.com`.

### C.3 Required Environment Variables & Existing Dependencies
- **Result:** `NOT CONFIGURED` | **Severity:** `High`
- **Exact File Path:** [.env.example](file:///c:/Projects/uwebbox/.env.example#L16-L35), [package.json](file:///c:/Projects/uwebbox/package.json#L17-L27)
- **Evidence:**
  - **Existing Email Dependency:** `nodemailer` (`^10.6.3`) and `@types/nodemailer` (`^8.0.2`), listed in `next.config.ts` `serverExternalPackages`.
  - **SMTP Env Vars Expected by Code:**
    - `SMTP_HOST` (required by `isSmtpConfigured()`)
    - `SMTP_PORT` (defaults to `"587"`; `465` enables implicit TLS `secure: true`)
    - `SMTP_USER` (required by `isSmtpConfigured()`)
    - `SMTP_PASS` (required by `isSmtpConfigured()`)
    - `SMTP_FROM` (optional fallback to `SMTP_USER`; `.env.example` shows `"UWebBox <noreply@uwebbox.com>"`)
  - **Auth Env Vars Related to Email:** `ADMIN_EMAIL`, `ADMIN_PASSCODE`, `GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `JWT_SECRET` (note: if `JWT_SECRET` is unset, `lib/server/auth.ts:75-80` generates an ephemeral in-memory secret per server restart, invalidating all sessions/tokens on serverless cold starts!).

### C.4 Readiness Assessment & Provider Criteria (`SMTP` vs `API` vs Both)
- **Is the app ready for `support@uwebbox.com` once a provider is configured?**
  - **Partially ready (`ISSUE FOUND`):** Simply plugging `SMTP_*` env vars into Vercel will enable *submitter auto-replies* and *welcome emails* via `nodemailer`, **but** the site will still display `support@uwebboxx.com` until `lib/site-settings.ts` is updated, UWebBox staff will still **not** receive inquiry notification emails until `POST /api/inquiries` is extended, and password reset / email verification do not exist yet.
- **SMTP vs. API Provider Recommendation:**
  - **Business Mailbox (Receiving & Replying at `support@uwebbox.com`):** Requires a mailbox/group provider (e.g., Google Workspace, Zoho Mail, Microsoft 365, or Cloudflare/forwarding + mailbox) with **MX**, **SPF**, **DKIM**, and **DMARC** DNS records on `uwebbox.com`.
  - **Application Transactional Sending (Next.js / Vercel Serverless):** In serverless environments like Vercel, opening raw SMTP connections (`nodemailer` per request) adds cold-start latency and can hit ISP/provider port or rate limits. Using a **Transactional Email HTTP API** (e.g., Resend, Postmark, Amazon SES API, or Brevo) — or an SMTP relay specifically intended for transactional mail (not a standard personal inbox login) — is strongly preferred. Ideally keep `nodemailer` SMTP as an optional adapter while adding a clean HTTP API provider adapter behind `lib/server/mailer.ts`.
- **Provider Evaluation Criteria (Decision Matrix for Owner):**
  1. Custom domain `uwebbox.com` support with full SPF, DKIM, and DMARC alignment.
  2. Separate **human mailbox** (`support@uwebbox.com`) vs **transactional sender** (`noreply@uwebbox.com` or `notifications@uwebbox.com`) so automated traffic never harms support inbox reputation.
  3. Vercel serverless compatibility (HTTPS API preferred over raw SMTP; no outbound port blocking).
  4. Bounce/complaint webhooks & delivery logs for auditability.
  5. Cost vs. expected monthly volume and team alias support (`support@`, `noreply@`).
- **Manual Access Required:** Domain registrar / Vercel DNS access (to add MX, SPF, DKIM, DMARC), email hosting account purchase/setup, and Vercel Environment Variables configuration.

---

## D. Technical SEO Audit

### D.1 Core Metadata, Layout, Font Loading & Error Routes

| Item | Result | Severity | Exact File Path | Evidence & Recommended Action |
|---|---|---|---|---|
| **Root Metadata & `metadataBase`** | `ISSUE FOUND` | `Critical` | [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L33-L103) | `metadataBase` and `alternates.canonical` fall back to `'https://uwebboxx.com'`. `openGraph.url` always points to `canonicalBase` (homepage), and `openGraph`/`twitter` are never overridden on subpages, so social shares of `/about` or `/products/eye-chart` display the homepage URL & title. Fix base domain to `https://uwebbox.com` and add per-page `openGraph` & `twitter` metadata. |
| **JSON-LD Structured Data** | `ISSUE FOUND` | `High` | [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L111-L125), [lib/site-settings.ts](file:///c:/Projects/uwebbox/lib/site-settings.ts#L202-L300) | Injects `Organization`, `WebSite`, and `FAQPage` globally into **every** route (even `/privacy`, `/portal`, `/admin-uwebbox`). `FAQPage` should only appear on pages where those Q&As are visibly rendered. `Organization.legalName` uses `'UWebBoxx'` and `sameAs` uses unverified `uwebboxx` URLs. Move `FAQPage` to `/` or `/about` (with visible FAQ UI) and fix `baseUrl` to `https://uwebbox.com`. |
| **Font Loading Strategy** | `ISSUE FOUND` | `Medium` | [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L12-L31), [app/globals.css](file:///c:/Projects/uwebbox/app/globals.css#L21-L55) | `layout.tsx` loads `Plus_Jakarta_Sans`, `DM_Sans`, and `IBM_Plex_Mono` via `next/font/google` (`--font-jakarta`, `--font-dm-sans`, `--font-ibm-mono`), but `globals.css` hardcodes system font stacks for `--font-display`, `--font-sans`, `--font-mono`, and `body`, completely ignoring those variables. Either wire the CSS variables into `@theme inline` or remove unused Google font imports to eliminate wasted font downloads. |
| **Error & 404 Pages** | `NOT FOUND` | `Medium` | `app/not-found.tsx`, `app/error.tsx` | Neither `app/not-found.tsx` nor `app/error.tsx` exists; Next.js falls back to generic `/_not-found`. Add branded `not-found.tsx` and `error.tsx` with clean navigation back to `/` and `/services`. |
| **Redirects** | `NOT CONFIGURED` | `Medium` | [next.config.ts](file:///c:/Projects/uwebbox/next.config.ts) | `redirects()` is absent. No redirect exists for legacy `/services/web-commerce` or canonical host normalization (`www.uwebbox.com` → `uwebbox.com` in Vercel Domains). |
| **All Pages `force-dynamic`** | `ISSUE FOUND` | `Medium` | All 19 `app/**/page.tsx` files | Every route sets `export const dynamic = 'force-dynamic'`, disabling static pre-rendering/ISR and increasing TTFB. Use `revalidate` (e.g., ISR) or separate static pages from dynamic CMS fetches where appropriate. |

### D.2 Route-by-Route Technical SEO Inspection

| Route | Indexable / Robots | Title & Description | Canonical (`uwebboxx.com` bug!) | H1 Structure | Content & Notes |
|---|---|---|---|---|---|
| `/` ([app/page.tsx](file:///c:/Projects/uwebbox/app/page.tsx)) | Indexable (`robots: true`) | Inherited from `layout.tsx` (`UWebBox — Software Engineering...`) | `settings.seo.canonicalUrl` (`https://uwebboxx.com`) | Single `<h1>` in `HomeShowcase.tsx` | **ISSUE FOUND:** Wrong domain (`uwebboxx.com`); `<h1>` text is dynamic (`settings.heroHeadline`). |
| `/about` ([app/about/page.tsx](file:///c:/Projects/uwebbox/app/about/page.tsx)) | Indexable | Unique title (`About UWebBox`) & description | `https://uwebboxx.com/about` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; displays `UWebBox (UWebBoxx)`; includes `DraftNotice` banner. |
| `/services` ([app/services/page.tsx](file:///c:/Projects/uwebbox/app/services/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/services` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; includes `DraftNotice` noting draft packages. |
| `/services/ai-automation` ([page.tsx](file:///c:/Projects/uwebbox/app/services/ai-automation/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/services/ai-automation` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; interactive simulator + `DraftNotice`. |
| `/services/software-engineering` ([page.tsx](file:///c:/Projects/uwebbox/app/services/software-engineering/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/services/software-engineering` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; strong substantive content + `DraftNotice`. |
| `/services/commerce-intelligence` ([page.tsx](file:///c:/Projects/uwebbox/app/services/commerce-intelligence/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/services/commerce-intelligence` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; hosts `CourierCheckerTool` (demo-only). |
| `/services/web-commerce` ([page.tsx](file:///c:/Projects/uwebbox/app/services/web-commerce/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/services/web-commerce` | Single `<h1>` | **ISSUE FOUND:** Transitional/duplicate route overlapping `/services/software-engineering` and `/services/commerce-intelligence` (duplicates `CourierCheckerTool`); not in Footer/Navbar, yet in `sitemap.ts`. |
| `/products` ([app/products/page.tsx](file:///c:/Projects/uwebbox/app/products/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/products` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; links to `https://3d.uwebboxx.com`. |
| `/products/eye-chart` ([page.tsx](file:///c:/Projects/uwebbox/app/products/eye-chart/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/products/eye-chart` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; functional browser tool + inquiry form. |
| `/products/3d-studio` ([page.tsx](file:///c:/Projects/uwebbox/app/products/3d-studio/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/products/3d-studio` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; links to `https://3d.uwebboxx.com`. |
| `/developers` ([app/developers/page.tsx](file:///c:/Projects/uwebbox/app/developers/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/developers` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; `DraftNotice` ("Public SDKs & live API keys are not issued yet"). |
| `/ai-lab` ([app/ai-lab/page.tsx](file:///c:/Projects/uwebbox/app/ai-lab/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/ai-lab` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; architecture preview with live AI inactive. |
| `/contact` ([app/contact/page.tsx](file:///c:/Projects/uwebbox/app/contact/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/contact` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; form renders `supportEmail` (`support@uwebboxx.com`). |
| `/work` ([app/work/page.tsx](file:///c:/Projects/uwebbox/app/work/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/work` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain + **Placeholder/Draft content** ("Draft Portfolio Slots", "Client case studies pending publication approval"). |
| `/pricing` ([app/pricing/page.tsx](file:///c:/Projects/uwebbox/app/pricing/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/pricing` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain + **Draft pricing** ("No active online billing or finalized price list yet"). |
| `/insights` ([app/insights/page.tsx](file:///c:/Projects/uwebbox/app/insights/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/insights` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain + **Draft content** ("Editorial Draft Queue", outlines only, no full articles). |
| `/portal` ([app/portal/page.tsx](file:///c:/Projects/uwebbox/app/portal/page.tsx)) | Indexable (currently!) | Unique title & description | `https://uwebboxx.com/portal` | Single `<h1>` in `ClientPortalView.tsx` | **ISSUE FOUND:** Login/registration utility page is currently indexable and listed in `sitemap.ts`; displays `support@uwebboxx.com`. |
| `/privacy` ([app/privacy/page.tsx](file:///c:/Projects/uwebbox/app/privacy/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/privacy` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; labeled `"Draft Legal Structure"`. |
| `/terms` ([app/terms/page.tsx](file:///c:/Projects/uwebbox/app/terms/page.tsx)) | Indexable | Unique title & description | `https://uwebboxx.com/terms` | Single `<h1>` | **ISSUE FOUND:** Wrong canonical domain; labeled `"Draft Legal Structure"`. |
| `/admin-uwebbox` ([app/admin-uwebbox/page.tsx](file:///c:/Projects/uwebbox/app/admin-uwebbox/page.tsx)) | `noindex, nofollow` | `'Private Console'` | None | `<h1>` in `AdminDashboardView.tsx` | **VERIFIED (Noindex)**, though disallowed in `robots.txt` too (see Section E). |
| `/api/*` (13 route handlers) | Disallowed in `robots.ts` | N/A | N/A | N/A | `VERIFIED` — properly excluded from crawling. |

- **Internal Links:** `VERIFIED` — Every `<Link href="...">` in `Navbar.tsx`, `SiteFooter.tsx`, `HomeShowcase.tsx`, and subpages resolves to an existing `app/**/page.tsx` route.
- **Image Alt Text:** `VERIFIED` with minor caveat — No `<img>` tags missing `alt`; `BrandLogo.tsx` uses `alt="U"` alongside text `"WebBox"`, and `AdminDashboardView.tsx` uses `alt="UWebBox"`.

---

## E. Sitemap and Indexing Audit

### E.1 Current `robots.ts` and `sitemap.ts` Behavior
- **Result:** `ISSUE FOUND` | **Severity:** `High`
- **Exact File Path:** [app/robots.ts](file:///c:/Projects/uwebbox/app/robots.ts), [app/sitemap.ts](file:///c:/Projects/uwebbox/app/sitemap.ts)
- **Evidence:**
  1. Both files fall back to `https://uwebboxx.com`, causing `sitemap.xml` URLs and `Sitemap:` directive to reference `uwebboxx.com` unless DB/CMS `canonicalUrl` is updated.
  2. `app/robots.ts:39` outputs `host: baseUrl`, which is a Yandex-only non-standard directive ignored by Google.
  3. `app/robots.ts:35` disallows `/admin-uwebbox` while `app/admin-uwebbox/page.tsx` sets `noindex, nofollow`. Disallowing prevents crawlers from reading the `noindex` meta tag if an external link ever points to it (acceptable for an unlinked private URL, though `X-Robots-Tag: noindex` without `Disallow` or auth gating is stricter).
  4. `app/sitemap.ts` currently includes **all 19 public routes**: `/`, `/services`, `/services/ai-automation`, `/services/software-engineering`, `/services/commerce-intelligence`, `/services/web-commerce`, `/products`, `/products/eye-chart`, `/products/3d-studio`, `/developers`, `/ai-lab`, `/about`, `/work`, `/pricing`, `/insights`, `/contact`, `/portal`, `/privacy`, `/terms`.
  5. **Should NOT be in sitemap / indexing review:**
     - `/portal`: Pure authentication/account-entry screen. **Recommend `noindex, follow` + exclude from sitemap** (it provides little standalone search value compared to `/products` and `/contact`).
     - `/services/web-commerce`: Transitional/overlapping page explicitly stating UWebBox expanded into `/services/software-engineering` and `/services/commerce-intelligence`. **Recommend 301/308 redirect to `/services` (or `noindex` + exclude from sitemap)** to avoid keyword/demo cannibalization.
     - `/work`, `/pricing`, `/insights`: Currently contain **draft/placeholder structures** ("Client case studies pending", "No active online billing", "Editorial Draft Queue"). Submitting incomplete draft pages to Google risks thin/soft-quality signals. **Recommend `noindex` or completing real content before indexing**, OR keeping `/pricing` indexable only once actual engagement scopes/pricing rules are finalized.
     - `/privacy`, `/terms`: Useful legal trust pages; keep accessible (`index` ok once finalized, low sitemap priority `0.3–0.4`), remove "Draft Legal Structure" banner only after legal review.
     - `/ai-lab`: Currently a static architecture preview with live AI inactive; keep indexable or consolidate into `/services/ai-automation` depending on Phase 2 content depth.

### E.2 Recommended Target Sitemap Structure (`https://uwebbox.com/sitemap.xml`)
- **Include (Core Public Indexable Pages):**
  - `/` (`priority: 1.0`)
  - `/services`, `/services/ai-automation`, `/services/software-engineering`, `/services/commerce-intelligence`
  - `/products`, `/products/eye-chart`, `/products/3d-studio`
  - `/developers`, `/about`, `/contact`, `/privacy`, `/terms`
  - Include `/work`, `/pricing`, `/insights` **only after** real non-draft content replaces the draft placeholders.
- **Exclude from Sitemap:**
  - `/portal` (add `robots: { index: false, follow: true }`)
  - `/services/web-commerce` (redirect or `noindex`)
  - `/admin-uwebbox` (`noindex, nofollow`)
  - `/api/*` (disallowed in `robots.txt`)
  - `/assets/aistudio/index_67d25e13.html` (remove obsolete static file in Phase 1)

---

## F. International SEO Opportunities

- **Result:** `ISSUE FOUND` | **Severity:** `Medium`
- **Exact File Path:** [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L114-L125), [lib/site-settings.ts](file:///c:/Projects/uwebbox/lib/site-settings.ts#L55-L299)
- **Evidence & Observations:**
  - **Language Declaration:** `<html lang="en">` is set in `app/layout.tsx:115`, while `WebSite` JSON-LD declares `inLanguage: ['en', 'bn']` and `ContactPoint` declares `availableLanguage: ['English', 'Bengali']`, even though all visible routes are English-only (aside from Bengali keywords in `alternateBrandNames`). Only declare `bn` on routes that actually serve Bengali content, or add localized `/bn` routes with `hreflang` later.
  - **Geographic & International Positioning:** `locationLine` states `'Dhaka, Bangladesh · Serving Worldwide'` and `phoneDisplay` states `'Direct Engineering Desk · Remote & International'`. This communicates remote-global readiness clearly without inventing fake street addresses, awards, or reviews.
  - **Organization & WebSite Schema:** `Organization` includes `knowsAbout`, `contactPoint` (customer support & sales), `logo`, and `sameAs`. However, `url` and `@id` point to `uwebboxx.com`, `legalName` is `'UWebBoxx'`, `sameAs` links to unverified `uwebboxx` profiles, and `WebSite` lacks `description` or explicit product/software offerings (`SoftwareApplication` schema on `/products/eye-chart` and `/products/3d-studio`).
  - **Opportunities:**
    1. Fix canonical/schema domain to `https://uwebbox.com` and verified official social URLs.
    2. Add `SoftwareApplication` JSON-LD on `/products/eye-chart` and `/products/3d-studio` (strictly reflecting actual browser-based capabilities).
    3. Add page-specific `openGraph` + `twitter` metadata with a dedicated `1200x630` OG banner image (currently reusing the square 512x512 logo with `summary` card).
    4. Consider dedicated `/bn` localization + `hreflang` only if Bengali copy is authored in a future phase.

---

## G. Performance and Technical Quality

| Check | Result | Severity | Exact File Path | Evidence & Recommended Action |
|---|---|---|---|---|
| **Unused Large Images in `src/assets/images/`** | `ISSUE FOUND` | `Low` | `src/assets/images/*.jpg` | Three ~600 KB `.jpg` files (~1.85 MB total) exist in `src/assets/images/` with zero references in `app/` or `components/`. Confirm whether needed or remove in a future cleanup phase. |
| **Heavy Logo PNG & Legacy Public HTML** | `ISSUE FOUND` | `Medium` | [public/assets/aistudio/uwebbox_logo_bf0c87de.png](file:///c:/Projects/uwebbox/public/assets/aistudio/uwebbox_logo_bf0c87de.png), [public/assets/aistudio/index_67d25e13.html](file:///c:/Projects/uwebbox/public/assets/aistudio/index_67d25e13.html) | Logo PNG is `447.5 KB` (heavy for favicons/metadata). Obsolete Coming Soon HTML/CSS/JS files (`index_67d25e13.html` with `hello@uwebbox.com`) are publicly served under `/assets/aistudio/`. Also `.aistudio/artifacts/` (~30 screenshots) was committed to Git. |
| **Font Loading Disconnect** | `ISSUE FOUND` | `Medium` | [app/layout.tsx](file:///c:/Projects/uwebbox/app/layout.tsx#L12-L31), [app/globals.css](file:///c:/Projects/uwebbox/app/globals.css#L21-L55) | Loads 3 Google Fonts that CSS overrides with system fonts (`globals.css`), adding unnecessary font requests/preloads without visual effect. |
| **Forced SSR (`force-dynamic`) Everywhere** | `ISSUE FOUND` | `Medium` | All 19 `app/**/page.tsx` files | Disables CDN edge caching & static prerendering; every page hit awaits `getSiteSettings()`. Switch static pages to ISR (`revalidate`) or cached settings reads. |
| **Unnecessary Client-Side Rendering** | `ISSUE FOUND` | `Low` | [components/HomeShowcase.tsx](file:///c:/Projects/uwebbox/components/HomeShowcase.tsx#L1), [components/AmbientBackground.tsx](file:///c:/Projects/uwebbox/components/AmbientBackground.tsx#L1) | Entire homepage (`HomeShowcase.tsx`, 726 lines) is `'use client'` solely for a category filter state and a hero `motion.div` fade-in, shipping the whole homepage text + divisions + `motion` JS to the client bundle instead of isolating interactive islands. |
| **Heavy Dev Dependencies** | `ISSUE FOUND` | `Low` | [package.json](file:///c:/Projects/uwebbox/package.json#L43) | `firebase-tools` (`^15.0.0`) is listed in `devDependencies` (not used in app source), adding hundreds of npm packages (`protobufjs`, `re2`) and slow `npm install` times. |
| **Accessibility Basics** | `VERIFIED` (with minor caveat) | `Low` | [components/Navbar.tsx](file:///c:/Projects/uwebbox/components/Navbar.tsx), [components/BrandLogo.tsx](file:///c:/Projects/uwebbox/components/BrandLogo.tsx#L46) | Good semantic landmarks, `aria-current`, `aria-expanded`, `:focus-visible` outlines, and `prefers-reduced-motion` handling in `AmbientBackground.tsx`. Minor issue: `BrandLogo` uses `alt="U"` next to `WebBox` text when not wrapped in an `aria-label` link. |
| **Mobile Responsiveness** | `VERIFIED` | `Low` | `app/globals.css`, `Navbar.tsx`, `HomeShowcase.tsx` | Responsive Tailwind breakpoints (`sm:`, `md:`, `lg:`), `clamp()` display typography, and dedicated mobile navigation drawer. |
| **Existing Feature Preservation** | `VERIFIED` | `Low` | `components/CourierCheckerTool.tsx`, `lib/courier-risk.ts`, `lib/server/ai-provider.ts` | Fraud Checker remains strictly demo-only (fictional data), paid AI APIs remain inactive, and existing logo/theme are intact. |

---

## H. External Verification — Read Only

Performed read-only DNS (`Resolve-DnsName`) and HTTPS (`Invoke-WebRequest`) checks on `2026-12-08` without modifying any record or logging into any account:

| Check Target | Result | Severity | Evidence |
|---|---|---|---|
| **NS Records (`uwebbox.com`)** | `VERIFIED` | `Low` | `ns1.vercel-dns.com`, `ns2.vercel-dns.com` (TTL 21600) |
| **A Records (`uwebbox.com`)** | `VERIFIED` | `Low` | `216.198.79.65`, `64.29.17.1` (TTL 1800, Vercel DNS) |
| **A Records (`www.uwebbox.com`)** | `VERIFIED` | `Low` | `64.29.17.65`, `216.198.79.1` (TTL 1792) |
| **MX Records (`uwebbox.com`)** | `NOT FOUND` | `Critical` | No MX records returned (SOA authority `ns1.vercel-dns.com` only). Confirming no email hosting is configured yet. |
| **TXT / SPF Records (`uwebbox.com`)** | `NOT FOUND` | `High` | No TXT records returned (no SPF or domain-verification TXT records). |
| **DMARC Record (`_dmarc.uwebbox.com`)** | `NOT FOUND` | `High` | No TXT record returned for `_dmarc.uwebbox.com`. |
| **DKIM Records (`uwebbox.com`)** | `NOT APPLICABLE` | `Low` | Email provider not yet chosen, so selector-specific DKIM records do not exist yet. |
| **Public Site (`https://uwebbox.com`)** | `ISSUE FOUND` | `Critical` | HTTP `404`, `Server: Vercel`, `X-Vercel-Error: NOT_FOUND`, `Content-Length: 79`. |
| **Public `robots.txt` (`https://uwebbox.com/robots.txt`)** | `ISSUE FOUND` | `Critical` | HTTP `404`, `Server: Vercel`, `X-Vercel-Error: NOT_FOUND`. |
| **Public `sitemap.xml` (`https://uwebbox.com/sitemap.xml`)** | `ISSUE FOUND` | `Critical` | HTTP `404`, `Server: Vercel`, `X-Vercel-Error: NOT_FOUND`. |
| **Public `www` (`https://www.uwebbox.com`)** | `ISSUE FOUND` | `High` | TLS/SSL channel trust error (`Could not establish trust relationship for the SSL/TLS secure channel`). Likely missing or unverified `www.uwebbox.com` domain binding/redirect in Vercel. |
| **Legacy Domain (`uwebboxx.com`)** | `NOT FOUND` | `Critical` | `Resolve-DnsName` returned no A or NS records (`uwebboxx.com` does not resolve). |

**Manual Verification Needed in External Consoles (Blocked from Local Audit):**
- Inspect Vercel Dashboard → Project **Deployments**, **Settings → Build & Development Settings** (Framework Preset, Output Directory, Root Directory), **Settings → Domains** (`uwebbox.com` & `www.uwebbox.com` SSL status), and **Settings → Environment Variables**.
- Google Search Console property status (verify domain property for `uwebbox.com` via DNS TXT once live).

---

## I. Critical Issues & Recommended Fix Priority

### Top Critical / High Issues
1. **[Critical] Live Vercel Deployment Returns `404` (`X-Vercel-Error: NOT_FOUND`) on `uwebbox.com` + SSL failure on `www.uwebbox.com`:** Requires Vercel Project settings verification (Framework Preset = `Next.js`, empty Root/Output Directory, `www` redirect domain binding) and fixing `output: 'standalone'` in `next.config.ts`. *(Requires manual Vercel account access.)*
2. **[Critical] Domain Mismatch (`uwebboxx.com` vs `uwebbox.com`) Across Entire App:** `uwebboxx.com` does not resolve in DNS, yet all 18 canonicals, `layout.tsx`, `robots.ts`, `sitemap.ts`, and `site-settings.ts` use `https://uwebboxx.com` and `support@uwebboxx.com`.
3. **[Critical/High] Email Provider, DNS (`MX`/`SPF`/`DKIM`/`DMARC`), and Admin Inquiry Notification Missing:** `uwebbox.com` has no MX/TXT/DMARC records; `POST /api/inquiries` does not email `support@uwebbox.com`; SMTP errors are silently swallowed; no email verification or password reset exists. *(Provider purchase & DNS require manual account/DNS access.)*
4. **[High] Unconfirmed `legalBrandName: 'UWebBoxx'` & Unverified `sameAs` Social Handles:** Exposed in footer, legal pages, and `Organization` JSON-LD.
5. **[High] Sitemap & Indexing Hygiene:** Draft pages (`/work`, `/pricing`, `/insights`), login gate (`/portal`), and legacy `/services/web-commerce` are in `sitemap.ts` and indexable; `FAQPage` JSON-LD is injected globally; subpages lack `openGraph`/`twitter` metadata; `app/not-found.tsx` and `app/error.tsx` are missing.

### Priority Order
- **P0 (Unblock Live Site):** Fix Vercel Project Framework/Domain settings so `https://uwebbox.com` serves the Next.js app instead of `404` and `www.uwebbox.com` redirects cleanly with valid SSL; adjust `output: 'standalone'` if needed.
- **P1 (Domain & Brand Truth):** Replace all `uwebboxx.com` / `support@uwebboxx.com` defaults and hardcoded canonicals with `https://uwebbox.com` and `support@uwebbox.com`; confirm `legalBrandName`, `3d` subdomain, and social links; remove obsolete `public/assets/aistudio/index_67d25e13.html`.
- **P2 (Email Setup):** Select email host + transactional sender, configure `MX` / `SPF` / `DKIM` / `DMARC` on Vercel DNS (`uwebbox.com`), set production env vars (`SMTP_*` or API key, `JWT_SECRET`, `MONGODB_URI`), add admin inquiry email notifications + structured error logging, and implement email verification / password reset if client accounts remain active.
- **P3 (Complete Technical SEO & Quality):** Clean `sitemap.ts` & `robots.ts`, add `noindex` on `/portal`, handle `/services/web-commerce` redirect, scope `FAQPage` JSON-LD properly, add per-route Open Graph/Twitter metadata + 1200×630 OG image, add `not-found.tsx`/`error.tsx`, fix `app/globals.css` Google font wiring, and optimize `force-dynamic` / unused assets.

---

## J. Phase-by-Phase Implementation Plan (Pending Your Approval)

- **Phase 1 — Vercel Deployment Alignment, Domain & Brand Canonicalization**
  - *Code:* Update `lib/site-settings.ts`, `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`, all 18 route canonicals, `AdminDashboardView.tsx`, and tests from `uwebboxx.com` / `support@uwebboxx.com` to `https://uwebbox.com` / `support@uwebbox.com`; confirm `legalBrandName` & social links; gate/remove `output: 'standalone'`; remove obsolete `public/assets/aistudio/index_67d25e13.html` (plus `.html/.js/.css` legacy Coming Soon files while keeping the brand logo asset).
  - *Manual (User):* In Vercel Dashboard, confirm Framework Preset = `Next.js`, clear custom Output Directory, bind & verify `www.uwebbox.com` → `uwebbox.com` redirect, and redeploy `main`.
- **Phase 2 — Email Hosting, DNS Records & Application Email Workflows**
  - *Manual (User):* Provision `support@uwebbox.com` (mailbox) and choose transactional email sender; add MX, SPF, DKIM, and DMARC records in Vercel DNS; configure production secrets (`SMTP_*` or API key, `JWT_SECRET`, `MONGODB_URI`) in Vercel.
  - *Code:* Update `lib/server/mailer.ts` (HTML + text + `replyTo` + error logging, and optional HTTP API adapter), send admin lead alert emails in `POST /api/inquiries` to `support@uwebbox.com`, and add email verification + password reset flows for Client Portal accounts.
- **Phase 3 — Technical SEO, Sitemap Hygiene & Social Metadata**
  - Clean `app/sitemap.ts` (exclude `/portal` and draft/transitional routes until ready), set `noindex` on `/portal`, redirect `/services/web-commerce`, add per-page `openGraph` & `twitter` metadata with a 1200×630 OG image, scope `FAQPage` JSON-LD only to pages with visible FAQ content, add `SoftwareApplication` schema for `/products/eye-chart` & `/products/3d-studio`, and create branded `app/not-found.tsx` & `app/error.tsx`.
  - *Manual (User):* Verify `https://uwebbox.com` in Google Search Console via DNS TXT and submit `https://uwebbox.com/sitemap.xml`.
- **Phase 4 — Performance, Font & Asset Cleanup**
  - Connect `app/globals.css` font variables to `next/font/google` (or remove unused Google font imports), replace `force-dynamic` with ISR/cached settings where safe, split `HomeShowcase.tsx` into Server Component + small client islands, optimize the 447.5 KB logo PNG, and clean unused `src/assets/images/`, `.aistudio/` artifacts, duplicate ESLint config, and unused `firebase-tools` devDependency.
