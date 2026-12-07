# GitHub-first plan (no cloud backend yet)

Goal: get everything green on GitHub, then connect a backend when you are ready.

## What works with no backend
The storefront runs on labelled demo data: home, explore, product, shop, market, cart, pricing, privacy, terms. Seller, admin, orders, chat and profile need a database (they say so on screen).

## Step 1. Push to GitHub
```powershell
git init
git add .
git commit -m "OjaSquare initial"
git branch -M main
git remote add origin https://github.com/<you>/ojasquare.git
git push -u origin main
git checkout -b develop
git push -u origin develop
```

## Step 2. Create the lockfile (once, in Codespaces)
CI installs with `--frozen-lockfile`, so it needs `pnpm-lock.yaml`.
```bash
pnpm install
pnpm lint && pnpm typecheck && pnpm test && pnpm build
git add pnpm-lock.yaml
git commit -m "Add lockfile"
git push
```
Fix anything that fails here first. Paste me the errors.

## Step 3. Watch CI on a pull request
Make a branch, change anything small, open a pull request into `develop`. Three checks run:
- **validate**: lint, typecheck, tests, build.
- **security**: secret scan and dependency audit.
- **migrations**: applies every SQL migration to a throwaway Postgres inside GitHub, then runs the security tests. This checks the database design with no Supabase account.

Deploy workflows stay switched off until you add a repository variable `DEPLOY_ENABLED=true` (Settings, Secrets and variables, Actions, Variables).

## Step 4. Protect the branches
Settings, Branches: protect `main` and `develop`. Require a pull request and the three checks above.

## Step 5. A real backend without a cloud account (optional)
Codespaces can run Supabase locally in Docker:
```bash
pnpm dlx supabase start      # first run downloads images, takes a few minutes
```
It applies the migrations and seed, then prints a local URL, anon key and service_role key. Put them in `apps/web/.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_ENABLE_DEV_LOGIN=true
ALLOW_DEV_SEED=true
```
Then `pnpm --filter web seed:dev`, `pnpm dev`, and sign in at /dev-login. If `supabase start` complains about the config, run `pnpm dlx supabase init` and send me the message.
