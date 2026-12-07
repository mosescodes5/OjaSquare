# Rollback and incident procedure

1. Stop releases: disable the production environment approvals or pause merges to `main`.
2. Identify the bad deployment (Vercel dashboard, Deployments; GitHub Actions run).
3. Roll back the web app: Vercel, Deployments, previous good deployment, **Promote to Production** (or `vercel rollback`).
4. Database: **do not assume a rollback is safe.** Migrations are forward-only. If the bad release included a migration, ship a new forward-fix migration. Restore from backup only for data loss, and only after assessing orders placed since the backup.
5. Verify critical journeys: login, browse, cart, checkout, seller accept, PIN handover.
6. Rotate any secret that may have leaked.
7. Write a short incident note: what happened, impact, fix, prevention.
