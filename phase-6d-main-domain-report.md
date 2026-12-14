# Phase 6D — Main Domain (`uwebbox.com`) Refactoring & Unified Launch Report

**Date:** 2026-12-14  
**Workspace:** `C:\Projects\uwebbox`  
**Verification:** `npm run lint` (0 errors), `npx tsc --noEmit` (0 errors), `npm run build` (exit code 0, 39/39 pages generated)

---

## 1. Cleanup & Retired Sections Removed
- **Artifacts & Lockfiles:** Removed `.aistudio/`, `tsconfig.tsbuildinfo` (added to `.gitignore`), and `bun.lock` (standardized on `package-lock.json`).
- **Retired Components & Routes Deleted:**
  - `components/FreeTrialBanner.tsx`
  - `lib/trial-options.ts`
  - `components/VideoStudioTool.tsx`
  - `components/ClientPortalView.tsx`
  - `app/products/3d-studio/page.tsx`
  - `app/software/3d-animation/page.tsx`
  - `app/software/ar-vr-environment/page.tsx`
- **Portal & Redirects:**
  - `app/portal/page.tsx` now cleanly redirects to `https://portal.uwebbox.com`.
  - Updated `next.config.ts` redirects (`/products/3d-studio`, `/3d-animation`, `/ar-vr-environment` -> `/software`; `/services/web-commerce` -> `/web-development`).
  - Updated `app/sitemap.ts`, `components/SiteFooter.tsx`, `components/ContactBriefForm.tsx`, `components/HomeShowcase.tsx`, `app/products/page.tsx`, `app/software/page.tsx`, `app/developers/page.tsx`, `app/services/page.tsx`, and `app/services/*`.
- **Focused 3 Core Offerings:**
  1. **UWebBox Commerce AI** (Flagship F-Commerce & E-Commerce AI Automation)
  2. **Custom Websites & E-Commerce Stores** (`/web-development` with Built-in UWebBox Ecosystem Bridge)
  3. **Smart Digital Eye Chart (iChart)** (Minimalist clinical Android TV & web page at `/eye-chart`)

---

## 2. Bilingual (`EN (USD) | বাং (BDT)`) Switcher & `/pricing`
- **Language Provider (`lib/i18n.tsx`):** Added `LanguageProvider` + `useLanguage()` using `useSyncExternalStore` backed by `localStorage` (`uwebbox-lang`), defaulting to `en` (USD) and switching cleanly to `bn` (BDT `৳`).
- **Navbar Toggle (`components/Navbar.tsx`):** Added `EN | বাং` pill toggle in the header.
- **Pricing Page (`app/pricing/page.tsx`, `components/PricingView.tsx`):**
  - **Tab 1 — Commerce AI SaaS Plans:** Free (`$0` / `৳০`), Starter (`$9` / `৳৯৯০`), Growth (`$24` / `৳২,৪৯০`), Pro (`$49` / `৳৪,৯৯০`), Ultimate (`$99` / `৳৯,৯৯০`), with bKash/Nagad & Global card billing notice.
  - **Tab 2 — Website & Store Development Packages:** Landing Page (`$120` / `৳৮,৫০০`), Full E-Commerce Store (`$320` / `৳২২,০০০`), Custom Web App (`$750+` / `৳৫৫,০০০+`), highlighting **"Built-in UWebBox Fraud Shield & Meta CAPI Ready"**.

---

## 3. Mobile-First Smart Dashboard Access UX
- **Cross-Subdomain Session Detection (`lib/client-session.ts`):** Added `hasPortalSessionCookie()` and `usePortalSession()` checking `document.cookie` for `uwebbox_session=1`.
- **Mobile Header Outside Hamburger (`components/Navbar.tsx`):** On `< 768px`, a prominent pill CTA is always visible next to the menu toggle (`Dashboard →` / `ড্যাশবোর্ড →` when `uwebbox_session=1` is present, or `Login` / `লগইন` when logged out).
- **Sticky Mobile Bottom Quick-Bar (`components/MobilePortalQuickBar.tsx`):** Dismissible sticky bar on mobile when `uwebbox_session=1` is present, linking directly to `https://portal.uwebbox.com`.
- **Smart Service CTAs:**
  - Commerce AI CTAs link to `https://portal.uwebbox.com/register?service=commerce` (or `https://portal.uwebbox.com` when logged in).
  - Website Build "Start with Account" CTAs link to `https://portal.uwebbox.com/register?service=web` (or `https://portal.uwebbox.com` when logged in).

---

## 4. Dedicated Lead Forms, MongoDB Collections, Telegram Alerts & Confirmation Modal
- **MongoDB Models (`lib/server/mongodb.ts`):**
  - `IchartLead` (`ichart_leads` collection): `clinicName`, `contactName`, `phone`, `email`, `cityCountry`, `trialDuration` (`7 Days` | `1 Month`), `status` (`New` | `Sent APK/Code` | `Active` | `Expired`).
  - `WebBuildLead` (`web_build_leads` collection): `name`, `businessName`, `websiteType` (`Landing Page` | `Full E-Commerce Store` | `Custom Web App`), `phone`, `email`, `brief`, `status` (`New` | `Contacted` | `In Progress` | `Completed`).
- **API Endpoints:**
  - `POST / GET /api/leads/ichart` and `PATCH /api/leads/ichart/[id]`
  - `POST / GET /api/leads/web-build` and `PATCH /api/leads/web-build/[id]`
- **Telegram Notification (`lib/server/telegram.ts`):** Sends immediate HTML-formatted alerts via `TELEGRAM_BOT_TOKEN` and `TELEGRAM_ADMIN_CHAT_ID` when configured (documented in `.env.example`).
- **Frontend Forms & Modal:**
  - `components/IchartTrialForm.tsx` on `/eye-chart`
  - `components/WebBuildRequestForm.tsx` & `components/WebDevelopmentView.tsx` on `/web-development`
  - `components/LeadConfirmationModal.tsx` showing bilingual confirmation popup on submit.

---

## 5. Refactored 3-Tab Admin (`/admin-uwebbox`) & Meta Legal Compliance
- **Admin Dashboard (`components/AdminDashboardView.tsx`):** Refactored into 3 clean tabs:
  1. **CMS & Pricing Editor**
  2. **Website Build Requests** (status badges & dropdown updates)
  3. **iChart Trial Requests** (status badges & dropdown updates)
  - Top-right link: `Open SaaS Super-Admin ↗` (`https://portal.uwebbox.com`).
- **Legal Pages (`app/privacy/page.tsx`, `app/terms/page.tsx`):** Explicitly cover Messenger, Instagram, WhatsApp Business API data processing, courier fraud lookup, and Meta Data Deletion instructions (`https://api.uwebbox.com/api/webhooks/meta/data-deletion`).
