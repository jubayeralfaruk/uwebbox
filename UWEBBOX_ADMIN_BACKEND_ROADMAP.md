# UWebBox Dynamic Backend & Private Admin CMS Roadmap

> **Private Admin Console URL:** `/admin-uwebbox`  
> **Security Rule:** Hidden from all public menus, sitemaps, and search engines (`robots.txt` disallowed + `noindex, nofollow`). Zero backend CMS state or unpublished items are rendered in HTML before valid Admin JWT authentication (`role === 'admin'`).

---

## Part 1 — Environment & Data Layer (`lib/cms-content.ts`, `lib/server/mongodb.ts`)
- [x] Document all required environment keys in `.env.example` (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSCODE`, `NEXT_PUBLIC_META_PIXEL_ID`, `SMTP_*`).
- [ ] Persist all dynamic CMS collections in **MongoDB** (`UWebBoxCmsContent` & `UWebBoxSiteSettings`) when `MONGODB_URI` is configured, with automatic local `.data/cms-store.json` + memory persistence when running locally without MongoDB.
- [ ] Strict Zod schema validation + NoSQL injection guards + sliding-window API rate limiting on every admin write endpoint.

---

## Part 2 — Protected Admin API (`/api/cms`, `/api/site-settings`, `/api/inquiries`)
- [ ] `GET /api/cms` — Returns public/published CMS sections (and full hidden/draft items only when authenticated as `admin`).
- [ ] `PUT / PATCH /api/cms` — Admin-only (`Authorization: Bearer <admin-jwt>`) partial or full section update supporting:
  - Creating new items in any section
  - Editing titles, categories, subcategories, badges, descriptions, bullet lists, URLs, and CTA labels
  - Toggling `visible` (Show / Hide on frontend without deleting)
  - Serial reordering (`Move Up ↑` / `Move Down ↓` / explicit order)
  - Deleting items or resetting a section to clean defaults
- [ ] `PATCH /api/site-settings` — Admin-only updates for Brand, Hero text, Primary & Secondary Emails, Phone / WhatsApp numbers, Location, Social URLs, **Meta Pixel ID (`metaPixelId`)**, and SEO metadata.

---

## Part 3 — 100% Dynamic Frontend Pages Connected to Backend
- [ ] **Home Page (`/`)**: Driven live by `SiteSettings` + `CmsContent` (Hero text, Trust checkmarks, Right-side Ecosystem Tabs, Featured `#1` Software card, Products preview, Services cards—4, 5, 6, or any count—and Why Next.js pillars).
- [ ] **Software Hub (`/software`)**: Dynamic Hero, Included Website Features, Interactive Demos list (serial-ordered, add/edit/hide/reorder), and Ecosystem Capabilities list.
- [ ] **Products Page (`/products`)**: Dynamic Header + serial-ordered Product & Software cards (launch new products, edit category/subcategory/edition/features/URL, move up/down).
- [ ] **Services Page (`/services`)**: Dynamic Header + serial-ordered Service Package Tiers + serial-ordered Individual Services.
- [ ] **About (`/about`) & Contact (`/contact`)**: Dynamic About Headline/Intro, Company Snapshot rows, Engineering Principles, Contact Process steps, Emails, and Phone/WhatsApp numbers.
- [ ] **7-Day Free Trial & Contact Dropdowns**: Automatically include newly added/published services & products from the backend!

---

## Part 4 — Private `/admin-uwebbox` Control Center Upgrade
- [ ] Zero pre-login data leakage: unauthenticated visitors only see the locked Admin Sign-In / First-Time Claim gate.
- [ ] Clean, intuitive visual CMS tabs inside `/admin-uwebbox`:
  1. **Home Builder** (Hero copy, Trust bullets, Right-side Ecosystem Tabs, Featured Software Spotlight, Why UWebBox Pillars — Add / Edit / Hide / Move ↑↓ / Delete)
  2. **Software Hub (`/software`)** (Header, Included Website Bullets, Interactive Demos & Capabilities — Add / Edit / Hide / Move ↑↓ / Delete)
  3. **Products (`/products`)** (Launch New Product, Category & Subcategory, Features, Links, Primary `#1` Highlight, Hide/Show, Serial Order ↑↓)
  4. **Services & Packages (`/services`)** (Package Plans + Individual Services — Add 5th/6th/7th service, Edit, Hide/Show, Move ↑↓, Delete)
  5. **About & Contact** (About intro, Company Snapshot rows, Principles, Emails, Phone/WhatsApp numbers, Location, Contact Process steps, Socials)
  6. **SEO & Meta Pixel** (Meta Pixel ID, Canonical URL, Meta Title, Meta Description, Keywords)
  7. **Trial & Contact Leads** (Incoming 7-day free trial & consultation requests with status updates: `new` → `reviewed` → `scheduled`)
  8. **System & Security Status** (Storage mode, JWT, Admin Auth, SMTP readiness)

---

## Part 5 — Automated Verification & GitHub Push
- [ ] Run unit test suite (`lib/*.test.ts`), `npx tsc --noEmit`, `npm run lint`, isolated `npm run build`, and push to GitHub `main`.
