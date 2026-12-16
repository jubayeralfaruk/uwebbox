# UWebBox Repository Rules — Git & Vercel Deployment

## 1. Multi-Account Deployment Separation (Permanent Project Rule)
To preserve separate free-tier bandwidth/cache quotas across Vercel Hobby accounts, keep these project mappings cleanly separated and never push unrelated repos unless requested:

- **Main Website (`C:\Projects\uwebbox` → `https://uwebbox.com`)**
  - **Vercel Account / Team:** `uwebbox` / `uwebboxx-5209` (`uwebboxx@gmail.com`)
  - **GitHub Repository Visibility:** `Public` (`jubayeralfaruk/uwebbox`, so Vercel Hobby does not apply private-repo collaboration blocks)
  - **Git Author Email Required:** `jubayeralfaruk@gmail.com` (verified on `@jubayeralfaruk`; unmatched emails like `uwebboxx@gmail.com` are blocked by Vercel)
  - **Optional Fallback Hook:** `.github/workflows/vercel-deploy-hook.yml` (runs `VERCEL_DEPLOY_HOOK_URL` if configured)

- **SaaS Portal & Backend (`C:\Projects\fcommerce-ai-frontend` → `https://app.uwebbox.com`, `C:\Projects\fcommerce-ai-saas` → `https://api.uwebbox.com`)**
  - **Vercel Account / Team:** `Blog Masters' projects` / `blogmasteres-9260` (`blogmasteres@gmail.com`, connected to GitHub `@jubayeralfaruk`)
  - **GitHub Repository Visibility:** `Private` (keep private — contains dashboard/SaaS source)
  - **Git Author Email Required:** `jubayeralfaruk@gmail.com` (verified on `@jubayeralfaruk`; `blogmasteres@gmail.com` is blocked by Vercel unless verified on GitHub `jubayeralfaruk`)

## 2. Pre-Push Safety Checklist
- Verify `git status -s` contains zero `.env` or secret files before staging/committing.
- Run `npm run lint && npm run build` in `uwebbox` before pushing code changes.
