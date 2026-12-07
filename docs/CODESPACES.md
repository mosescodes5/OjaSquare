# Running OjaSquare in GitHub Codespaces

## 1. Put the code on GitHub
Unzip the project, then in the unzipped folder:
```powershell
git init
git add .
git commit -m "OjaSquare initial"
git branch -M main
git remote add origin https://github.com/<you>/ojasquare.git
git push -u origin main
```
(`.gitignore` already keeps `.env*` files out.)

## 2. Create a DEV Supabase project
Use a project that holds only test data. In **SQL Editor**, run each file in `supabase/migrations/` in filename order, then `supabase/seed.sql`.

## 3. Add Codespaces secrets
GitHub, Settings, Codespaces, Secrets (give the repo access):

| Secret | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (only the seed script uses it) |
| `NEXT_PUBLIC_ENABLE_DEV_LOGIN` | `true` |
| `ALLOW_DEV_SEED` | `true` |

## 4. Start
Open the repo, **Code, Codespaces, Create codespace**. When it finishes installing, in the terminal:
```bash
pnpm --filter web seed:dev   # creates 3 test users and a test shop with products
pnpm dev
```
Open the forwarded port 3000, go to **/dev-login**, and tap Customer, Seller or Admin.

If you add or change a secret, restart the codespace so the terminal sees it.

## Safety
- The dev login and seed script are for a dev project only. Never set `NEXT_PUBLIC_ENABLE_DEV_LOGIN` on Vercel staging or production.
- Test accounts use a published password. Delete them (Supabase, Authentication, Users) before any real launch.
- Never commit the service_role key.
