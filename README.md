# Simple Blog

A modern, mobile-friendly blog hosted on **GitHub Pages**, with posts and images stored in **Supabase**. Anyone with the link can read; writers use a **shared password** to publish.

## Features

- Public post list and detail pages (Markdown body, image gallery)
- Write page with required **title**, **date**, **writer**, optional body and **multiple images**
- Shared-password writer login (Supabase Auth)
- Export all posts by a writer to **PDF**, sorted oldest → newest by date/time

## Quick start (local)

1. Clone or copy this repo and install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in your Supabase values:

   ```bash
   cp .env.example .env
   ```

   For local dev, set `VITE_BASE_PATH=/` in `.env`.

3. Set up Supabase (see below).

4. Run the dev server:

   ```bash
   npm run dev
   ```

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).

2. Run the SQL in [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) in **SQL Editor**.

3. Create storage bucket `blog-images` (public). See [`supabase/STORAGE_SETUP.md`](supabase/STORAGE_SETUP.md).

4. **Authentication → Users → Add user**  
   Create one user (e.g. `writer@yourblog.app`) with a strong password. Share that password with anyone who should write. Set the same email in `VITE_WRITER_EMAIL`.

5. **Project Settings → API**  
   Copy **Project URL** and **anon public** key into `.env`:

   - `VITE_SUPABASE_URL` — use the **Project URL** only (e.g. `https://abcdefgh.supabase.co`). Do **not** add `/rest/v1/` or `/auth/v1/`.
   - `VITE_SUPABASE_ANON_KEY`

## GitHub Pages deploy

1. Push this repo to GitHub.

2. **Settings → Secrets and variables → Actions** — add:

   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_WRITER_EMAIL` (optional, defaults in app)

3. **Settings → Pages → Build and deployment**  
   Source must be **GitHub Actions** (not “Deploy from a branch” on `main`).

4. Push to `main` or run **Actions → Deploy to GitHub Pages → Run workflow**.

5. Open: `https://<username>.github.io/<repo-name>/#/`  
   Example: `https://ryandelacruz667.github.io/simple-blog/#/`

### Red X on commit / workflow failed?

1. Open **Actions** → **Deploy to GitHub Pages** → the failed run.
2. Click the **build** job → expand **Install dependencies** (`npm ci`) to read the exact error.
3. Common fix: from your project folder run `npm install`, commit `package-lock.json`, and push again.
4. Re-run: **Actions** → **Deploy to GitHub Pages** → **Run workflow**.

The commit shows a red X when this workflow fails. A separate **pages build and deployment** run may still succeed if Pages is also set to deploy from a branch—that can leave the site blank. Use **only** GitHub Actions as the Pages source (see step 3 above).

### Blank white page?

| Cause | Fix |
|--------|-----|
| Pages source is **main branch** (raw source, not built) | Switch Pages to **GitHub Actions** and wait for a green deploy |
| Deploy workflow failed | **Actions** tab → open the failed run → fix errors (often missing secrets) |
| Old build with wrong asset paths | Push a new commit or re-run the workflow after pulling latest code |
| JS still 404 | Hard refresh (`Ctrl+Shift+R`) or try the `/#/` URL above |

To verify locally before deploy:

```bash
npm run build
npm run preview
```

Then open the preview URL shown in the terminal.

## Troubleshooting

### `new row violates row-level security policy`

This almost always means **storage policies** are missing (image upload blocked), or table policies were not applied.

1. Open **Supabase → SQL → New query**.
2. Paste and run the entire file [`supabase/fix_rls.sql`](supabase/fix_rls.sql).
3. Confirm bucket **blog-images** exists under **Storage** (public).
4. On the site: **Write → Unlock writing** again, then publish.

Posts without images may still work; adding images requires the storage policies above.

## Security notes

- The Supabase **anon key** is public in the frontend; **RLS** must stay enabled (see migration).
- The write password is the Supabase user password — rotate it in the dashboard if leaked.
- All published posts are public; there are no drafts in v1.
- Images are limited in the UI to JPEG/PNG/WebP/GIF, max 5 MB each.

## Tech stack

- Vite, React, TypeScript, Tailwind CSS v4
- React Router (`HashRouter` for GitHub Pages)
- Supabase (Postgres, Auth, Storage)
- jsPDF for exports
