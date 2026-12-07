# Deployment guide

## Environments
| Environment | Trigger | Supabase | Vercel project |
|---|---|---|---|
| Preview | every pull request | staging project (test data only) | staging project, preview env |
| Staging | push to `develop` | staging project | staging project (its "production") |
| Production | push to `main` | production project | production project |

Never point preview or staging at the production Supabase project.

## One-time setup
1. Create two Supabase projects (staging, production) and two Vercel projects. In each Vercel project set **Root Directory** to `apps/web` and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` for that environment.
2. GitHub, Settings, Environments: create `staging` and `production`. Add required reviewers to `production` for manual approval.
3. Add these secrets to **each** environment (different values per environment):
   `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF`.
   Repository-level secrets for previews: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_STAGING_PROJECT_ID`. Optional: `SLACK_WEBHOOK_URL`.
4. Commit `pnpm-lock.yaml` (run `pnpm install` once). CI uses `--frozen-lockfile`.
5. Protect `main` and `develop`: require pull requests, require the checks `validate`, `security` and `migrations`, require one approval, block direct pushes.
6. Set `SUPABASE_SERVICE_ROLE_KEY` only in server-side settings. Never in `NEXT_PUBLIC_*`.

## Release flow
feature branch, pull request into `develop` (CI + preview), merge (staging deploys), test on staging, pull request `develop` into `main`, approve the production environment gate.

## Migrations
Files in `supabase/migrations/` are applied by `supabase db push`, forward-only. Never edit an applied migration; add a new one. The database check warns on `drop` or `truncate`: take a backup first.

## Known TODOs
- Pin every third-party action to a reviewed commit SHA (Dependabot will propose updates).
- Pin the Vercel CLI version.
- Add Sentry, uptime checks and the Expo/EAS `mobile-build.yml` when the mobile app exists.
