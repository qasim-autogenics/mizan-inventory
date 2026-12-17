# Mizan inventory

A responsive English/Urdu inventory and sales interface for a small Islamic shop.

## Run locally

1. Install Node.js 20 or newer.
2. In this directory, run:

```bash
npm install
npm run dev
```

Open the local address Vite prints in the terminal.

## Connect Supabase

1. Create a project at [database.new](https://database.new/).
2. Open **SQL Editor**, paste `supabase/schema.sql`, and click **Run**.
3. Open the project's **Connect** dialog and copy the Project URL and publishable key.
4. Copy `.env.example` to `.env.local` and replace both placeholder values.
5. In **Authentication → Users**, create the shop owner's account during testing.

Only the publishable key belongs in the web app. Never place a Supabase secret/service key or Groq key in a `VITE_` variable.

## Push to GitHub

Create an empty GitHub repository without a generated README, then run:

```bash
git init -b main
git add .
git commit -m "Initial Mizan inventory app"
git remote add origin https://github.com/YOUR-NAME/mizan-inventory.git
git push -u origin main
```

The included `.gitignore` prevents local environment files and build output from being committed.

## Deploy with Vercel

1. Sign in to Vercel with GitHub.
2. Select **Add New → Project** and import `mizan-inventory`.
3. Vercel should detect **Vite** automatically. Keep the defaults:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Under **Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Production, Preview, and Development.
5. Deploy. Every later push to GitHub will create a new deployment automatically.

Environment-variable changes only affect new deployments, so redeploy after changing them.
