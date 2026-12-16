# UWebBox Repository Rules — Git & Vercel Deployment

## 1. Multi-Account Deployment Separation (Permanent Project Rule)
To preserve separate free-tier bandwidth/cache quotas across Vercel Hobby accounts, keep these project mappings cleanly separated and never deploy `fcommerce-ai-*` when only `uwebbox` updates are requested (and vice versa):

- **Main Website (`C:\Projects\uwebbox` → `https://uwebbox.com`)**
  - **Vercel Account / Team:** `uwebbox` / `uwebboxx-5209` (`uwebboxx@gmail.com`)
  - **Local Git Email:** `uwebboxx@gmail.com`
  - **Vercel Hobby Private-Repo Constraint:** Because the GitHub repository (`jubayeralfaruk/uwebbox`) is private under `@jubayeralfaruk` while the Vercel Hobby project is on `uwebboxx-5209`, Vercel Hobby blocks automatic contributor git pushes on private repos. Use the `VERCEL_DEPLOY_HOOK_URL` GitHub Actions secret (configured in `.github/workflows/vercel-deploy-hook.yml`) or manual **Redeploy** from the `uwebboxx-5209` Vercel dashboard (or transfer the repo to a GitHub account owned by `uwebboxx@gmail.com`).

- **SaaS Portal & Backend (`C:\Projects\fcommerce-ai-frontend` → `https://app.uwebbox.com`, `C:\Projects\fcommerce-ai-saas` → `https://api.uwebbox.com`)**
  - **Vercel Account / Team:** `Blog Masters' projects` / `blogmasteres-9260` (`blogmasteres@gmail.com`, connected to GitHub `@jubayeralfaruk`)
  - **Git Author Email Required for Vercel Auto-Deploy:** `jubayeralfaruk@gmail.com` (verified on `@jubayeralfaruk`; `blogmasteres@gmail.com` is blocked by Vercel unless added & verified on GitHub `jubayeralfaruk`).

## 2. Pre-Push Safety Checklist
- Verify `git status -s` contains zero `.env` or secret files before staging/committing.
- Run `npm run lint && npm run build` in `uwebbox` before pushing code changes.
