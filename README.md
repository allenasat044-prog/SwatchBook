# SwatchBook
<p align="center">
  <img src="https://raw.githubusercontent.com/allenasat044-prog/assets/main/gifs/discocat.gif" width="100%" height="250" alt="Banner">
</p>

A private UI/UX prompt and template library for a team.

**Live app:** https://swatch-book-nine.vercel.app (you need an invite code to register)

**Stack:** React, Vite and Tailwind v4, with Supabase (Postgres, Auth, Storage) as the backend. Hosted on Vercel.

## Features

- Invite-only signup with admin and member roles
- Templates with prompts, reference links, tags, categories and screenshots
- Looping 5 to 6 second video previews
- Search, filters, favourites and sorting (including Most copied and Most discussed)
- Comments on templates
- Themes and a Playground for mixing templates
- Weekly link checker bot (GitHub Actions)

## Set up your own copy

1. Create a project at supabase.com.
2. In `supabase/schema.sql`, change `CHANGE-ME-TEAM-CODE` to your own invite code. Run it in the SQL Editor, then run the `stage*.sql` files in number order.
3. Authentication → Providers → Email: turn off "Confirm email".
4. Run it locally:

```bash
cd client
cp .env.example .env     # add your project URL and anon or publishable key
npm install
npm run dev              # http://localhost:5173
```

The first account registered becomes the admin. Run `supabase/check_setup.sql` to confirm the database is ready.

## Deploy

Import the repo into Vercel, set the root directory to `client`, and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Then add the site address in Supabase under Authentication → URL Configuration.

## Link checker

Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as GitHub Actions secrets. See `STAGE8.md`. Never put the secret key in the app or in Vercel.

<p align="center">
  <img src="https://raw.githubusercontent.com/allenasat044-prog/assets/main/gifs/sup.gif" width="100%" height="250" alt="Banner">
</p>
