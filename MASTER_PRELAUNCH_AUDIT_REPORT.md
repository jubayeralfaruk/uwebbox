# UWebBox Ecosystem — Master Pre-Launch Audit Report

**Repositories Covered:**
- Main Website (`https://uwebbox.com`): `C:\Projects\uwebbox`
- SaaS Portal Frontend (`https://app.uwebbox.com`): `C:\Projects\fcommerce-ai-frontend`
- SaaS API Backend (`https://api.uwebbox.com`): `C:\Projects\fcommerce-ai-saas`

---

## 1. Summary of Changes Implemented

### 1. Strict Language Isolation (`EN` vs `BN`) & Cross-Subdomain Language Sync
- **`uwebbox/lib/i18n.tsx` & `fcommerce-ai-frontend/src/lib/i18n.tsx`:** Synchronized language preference via cross-subdomain cookie `uwebbox_lang` (`en` | `bn`, set with `Domain=.uwebbox.com; Path=/; Max-Age=31536000; SameSite=Lax` in production and `Path=/` on `localhost`) alongside `localStorage` (`uwebbox_lang`, migrating legacy `uwebbox-lang` on `uwebbox`).
- **`fcommerce-ai-frontend` Pure EN/BN Audit:**
  - Added an `EN | বাং` switcher in `src/components/uwebbox/PortalTopNav.tsx` and `src/components/uwebbox/AuthScreen.tsx`.
  - Audited and isolated `AuthScreen.tsx`, `OnboardingGateModal.tsx`, `PortalTopNav.tsx`, `PortalSidebar.tsx`, `PortalApp.tsx`, `OverviewDashboard.tsx`, `OmnichannelInbox.tsx`, `OrdersFraudShield.tsx`, `ProductsCatalogView.tsx`, `CampaignsView.tsx`, `ChannelsAutomation.tsx`, `TeamSettingsView.tsx`, `WalletBillingView.tsx`, `SetupGuideModal.tsx`, and `UWebBoxPortalShell.tsx` so `en` mode renders zero mixed Bengali text and `bn` mode renders clean Bengali.

### 2. Context-Aware Default Theme (`Site & Login = Light`, `Dashboard = Dark`) & Cross-Subdomain Sync
- **Automatic Context Default (`uwebbox_theme` unset):**
  - **Public Marketing Site (`uwebbox.com`) & Public Auth Pages (`/login`, `/register` on `app.uwebbox.com`):** Default to `'light'` (or Admin-configured `defaultTheme` on `uwebbox.com`, defaulting to `'light'`).
  - **Authenticated Portal Dashboard (`app.uwebbox.com` after login):** Automatically switches the default workspace theme to `'dark'` (`#0B0F19` deep slate canvas, `#111827` cards) when no explicit `uwebbox_theme` cookie/localStorage override is present.
- **Explicit User Override & Blocking `<head>` Script:**
  - Clicking the theme toggle on either domain writes `uwebbox_theme` (`Domain=.uwebbox.com; Path=/; Max-Age=31536000; SameSite=Lax` in production, `Path=/` on localhost) + `localStorage`.
  - Added synchronous blocking `<script>` tags inside `<head>` of both `uwebbox/app/layout.tsx` and `fcommerce-ai-frontend/src/app/layout.tsx` resolving (`uwebbox_theme` cookie -> route/auth default -> `<html>` `dark` class + `data-theme`) before first paint.
- **Admin Default Theme Control:**
  - Added `defaultTheme: 'light' | 'dark' | 'system'` (default `'light'`) to `SiteSettings` (`uwebbox/lib/site-settings.ts`, `uwebbox/lib/server/mongodb.ts`, and `uwebbox/components/AdminDashboardView.tsx`).

### 3. Premium Layered Dashboard Design & Non-Technical Merchant UX (`fcommerce-ai-frontend`)
- **3-Layer Elevation & Soft Color Tokens (`src/app/globals.css`, `PortalSidebar.tsx`, `PortalTopNav.tsx`):**
  - **Light Mode:** `#F4F6F9` alabaster canvas, frosted `bg-white/85 backdrop-blur-md` sidebar/top-nav with `border-slate-200/80`, pure `#FFFFFF` `rounded-2xl` cards with soft diffused shadow (`0 1px 3px rgba(15,23,42,0.03), 0 8px 24px rgba(15,23,42,0.03)`).
  - **Dark Mode:** `#0B0F19` obsidian canvas, `#111827` elevated cards, `#1E293B` borders, `#F1F5F9` primary text, `#94A3B8` secondary text.
  - **Indigo Brand Accent & Pastel Pills:** Deep indigo (`#4F46E5` / `#6366F1`) primary CTAs and active sidebar pills (`bg-indigo-50 text-indigo-700` light / `bg-indigo-500/15 text-indigo-300` dark), semantic pastel status pills (`.uwb-pill-emerald`, `.uwb-pill-amber`, `.uwb-pill-rose`, `.uwb-pill-sky`), and `tabular-nums` (`font-mono-num`) for `৳` currency and metrics.
- **Non-Technical Merchant UX:**
  - Dismissible & auto-completing **3-Step Quick-Start Checklist** in `OverviewDashboard.tsx` (`Connect Facebook Page / WhatsApp`, `Add Your First Product`, `Enable AI Auto-Reply`).
  - Actionable Fraud Risk pills in `OrdersFraudShield.tsx` (`Safe Customer`, `Confirm via Call`, `High Risk — Ask Advance`).
  - Guided icon empty states + 1-click primary CTAs across Orders, Products, Inbox, and Campaigns.
  - Collapsible **"Advanced Settings"** sections in `ProductsCatalogView.tsx` (SKU with auto-generation fallback & localized title), `ChannelsAutomation.tsx` (manual Webhook URL), and `TeamSettingsView.tsx` (SDK embed script) plus sticky save bar feedback.

### 4. Long-Lived (30-Day) Persistent Login Session, Subdomain Standardization & Firebase Cleanup
- **`fcommerce-ai-saas/src/modules/auth/auth.controller.js` & `auth.routes.js`:**
  - Configured `uwebbox_rt` (`HttpOnly; Secure; SameSite=None; Domain=.uwebbox.com; Path=/api/auth; Max-Age=2592000` in `NODE_ENV=production`) and `uwebbox_session=1` (`Path=/; Max-Age=2592000; Domain=.uwebbox.com; Secure; SameSite=None` in `NODE_ENV=production`) with 30-day sliding refresh token rotation and reuse detection.
  - Kept access JWTs short-lived (15 minutes via `JWT_EXPIRES_IN`), added `GET /api/auth/sessions` and `DELETE /api/auth/sessions/:id` for individual session revocation, and verified `POST /api/auth/google` links `googleId` to existing `User` matching `email` without duplicate tenants.
  - Verified zero `portal.uwebbox.com` links remain across all 3 repositories, and removed all unused Firebase Auth helper/schema remnants (`verifyFirebaseIdToken`, `firebaseUid`, `'firebase'`) from `uwebbox/lib/server/auth.ts` and `uwebbox/lib/server/mongodb.ts`.

### 5. Custom Branded Error & 404 Pages
- **`fcommerce-ai-frontend`:** Added `src/components/uwebbox/PortalNotFoundView.tsx`, `src/app/not-found.tsx`, and `src/app/error.tsx`, plus unknown path and invalid `?section=` handling inside `PortalApp.tsx`.
- **`uwebbox`:** Upgraded `app/not-found.tsx` (with `components/NotFoundContent.tsx`) and `app/error.tsx` with theme-aware bilingual UI and Home + `https://app.uwebbox.com` navigation.
- **`fcommerce-ai-saas`:** Updated `src/server.js` 404 fallback to return `{ error: "Not found", docs: "https://uwebbox.com/developers" }` and moved `requireAuth` per-route in `src/routes/tenant.routes.js` and `src/modules/courier/courier.routes.js` so unknown `/api/*` paths fall through to the 404 JSON handler.

### 6. Meta Webhooks, Public Data Deletion & OAuth Callback Alignment
- **`fcommerce-ai-saas`:** Mounted `GET`/`POST /api/webhooks/meta` and `GET`/`POST /api/webhooks/meta/data-deletion` before `requireAuth` (`src/server.js`, `src/controllers/webhook.controller.js`).
- **Meta Page / IG OAuth Connect:** Added `GET /api/channels/meta/oauth/start` and public `GET /api/channels/meta/oauth/callback` (`channels.controller.js`, `channels.routes.js`), wired into `src/lib/api.ts` and `ChannelsAutomation.tsx`.

### 7. Environment Variable Audit & Cleanup
- Preserved all filled values in local `.env` / `.env.local` files; removed only 2 empty unreferenced keys (`SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWD`) from `fcommerce-ai-saas/.env`.
- Rewrote `.env.example` in all 3 repositories to contain strictly required `KEY=` lines with zero `#` comments and zero descriptive text inside values.

### 8. Production Hardening
- **`fcommerce-ai-saas`:** Verified `app.set('trust proxy', 1)`, updated `"start"` to `"node --max-old-space-size=400 src/server.js"`, enforced `5MB` `multer` limit (`src/modules/uploads/upload.routes.js`), hardened Upstash `rediss://` TLS + retry resilience (`src/config/redis.js`), and verified MongoDB TTL indexes across `RefreshSession`, `UsageEvent`, and `FraudCache` (90-day TTL safety cleanup).
- **`uwebbox`:** Verified per-IP & per-user rate limiting on `app/api/ai/think/route.ts` (including pre-auth IP firewall), added `"Coming Soon (Phase 2)"` badge to `app/services/ai-calling/page.tsx`, and removed `tsconfig.tsbuildinfo` from disk and Git index.

---

## 2. Meta Developer Dashboard Configuration (Exact Production URLs)

- **Valid OAuth Redirect URI:**
  `https://api.uwebbox.com/api/channels/meta/oauth/callback`
- **Webhook Callback URL:**
  `https://api.uwebbox.com/api/webhooks/meta`
- **Data Deletion Request URL:**
  `https://api.uwebbox.com/api/webhooks/meta/data-deletion`

---

## 3. Clean Required Environment Variables by Deployment Target

### A. Render — `fcommerce-ai-saas` (`https://api.uwebbox.com`)
```env
NODE_ENV=production
PORT=10000
PUBLIC_URL=https://api.uwebbox.com
API_BASE_URL=https://api.uwebbox.com
FRONTEND_URL=https://app.uwebbox.com
CORS_ORIGINS=http://localhost:3001,https://app.uwebbox.com,https://uwebbox.com
COOKIE_DOMAIN=.uwebbox.com
MONGODB_URI=
FRAUD_DB_URI=
REDIS_URL=
ENABLE_EMBEDDED_WORKERS=true
AUTO_REPLY_ENABLED=true
SAAS_API_SECRET=
JWT_SECRET=
JWT_EXPIRES_IN=15m
ENCRYPTION_MASTER_KEY=
SUPER_ADMIN_EMAILS=
GOOGLE_CLIENT_ID=
CLOUDFLARE_TURNSTILE_SECRET=
GEMINI_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
PLATFORM_DAILY_SPEND_CAP_BDT=500
META_VERIFY_TOKEN=
META_APP_SECRET=
META_APP_ID=
TEST_PAGE_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_ACCESS_TOKEN=
ADMIN_WHATSAPP_NUMBER=
SUPPORT_WHATSAPP_NUMBER=
BD_COURIER_API_URL=
BD_COURIER_API_KEY=
COURIER_FRAUD_API_URL=
COURIER_FRAUD_API_KEY=
PAYMENT_WEBHOOK_SECRET=
BKASH_MERCHANT_NUMBER=
BKASH_APP_KEY=
NAGAD_MERCHANT_NUMBER=
NAGAD_MERCHANT_ID=
BREVO_API_KEY=
SENDPULSE_CLIENT_ID=
SENDPULSE_CLIENT_SECRET=
RESEND_API_KEY=
EMAIL_FROM=UWebBox AI <no-reply@uwebbox.com>
TELEGRAM_BOT_TOKEN=
TELEGRAM_BOT_USERNAME=
TELEGRAM_WEBHOOK_SECRET=
TELEGRAM_ADMIN_CHAT_ID=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### B. Vercel — `uwebbox` (`https://uwebbox.com`)
```env
APP_URL=https://uwebbox.com
MONGODB_URI=
JWT_SECRET=
ADMIN_EMAIL=
ADMIN_PASSCODE=
GOOGLE_CLIENT_ID=
GEMINI_API_KEY=
AI_LAB_ALLOW_CLIENT_RESEARCH=
NEXT_PUBLIC_SAAS_PORTAL_URL=https://app.uwebbox.com
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
SUPPORT_NOTIFICATION_EMAIL=
NEXT_PUBLIC_META_PIXEL_ID=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
TELEGRAM_BOT_TOKEN=
TELEGRAM_ADMIN_CHAT_ID=
```

### C. Vercel — `fcommerce-ai-frontend` (`https://app.uwebbox.com`)
```env
NEXT_PUBLIC_API_URL=https://api.uwebbox.com
NEXT_PUBLIC_SITE_URL=https://uwebbox.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_HQ_SECRET_SLUG=
```

---

## 4. Verification Results

- **`C:\Projects\fcommerce-ai-saas` (`node --test tests/*.test.js`):**
  - **50 / 50 tests passed** (`0` failures, `23.3s`).
- **`C:\Projects\fcommerce-ai-frontend` (`npm run lint && npm run build`):**
  - ESLint passed with **0 errors, 0 warnings**; Next.js `16.5.1` Turbopack production build succeeded (`11/11` static pages generated).
- **`C:\Projects\uwebbox` (`npm run lint && npm run build`):**
  - ESLint passed with **0 errors**; Next.js `15.5.29` production build succeeded (`32/32` static pages generated).
