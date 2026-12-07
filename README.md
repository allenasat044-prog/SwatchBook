# Swatchbook (working title)
<p align="center">
  <img src="https://raw.githubusercontent.com/allenasat044-prog/assets/main/gifs/discocat.gif" width="100%" height="250" alt="Banner">
</p>


Private UI/UX prompt and template library. **Stage 1 (Supabase version): auth and app shell.**
Stack: React + Vite + Tailwind v4 on the front, Supabase (Postgres, Auth, Storage) as the whole backend. There is no Express server.

## One-time Supabase setup

1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql`, **change `CHANGE-ME-TEAM-CODE` to your invite code**, run it.
3. Authentication → Providers → Email → turn **off** "Confirm email" (simplest for a private team tool).
4. Project Settings → API → copy the Project URL and the `anon` public key into `client/.env`.
   Never use the `service_role` key in the app.

## Run

```bash
cd client
cp .env.example .env     # then fill in the two values
npm install
npm run dev              # http://localhost:5173
```

Register at /register with your invite code. The first account becomes the admin.

## How it works

- Signup passes the invite code as user metadata. A database trigger checks it and rolls back the signup if it is wrong, so it cannot be bypassed from the browser.
- Roles live in `public.profiles`. Row Level Security lets any logged-in member read profiles, and only admins change other members' roles.
- Team members can see each other's names and emails.

## Test checklist

1. Register with a wrong invite code: "That invite code is not valid."
2. Register with the right code: you land on the dashboard as Admin.
3. Log out, register a second account: Member, no Members link.
4. As admin, promote that account on the Members page.
5. Visit /nope for the 404, and /members while logged out to be sent to login.
6. Toggle Dark, refresh: the theme stays.

<p align="center">
  <img src="https://raw.githubusercontent.com/allenasat044-prog/assets/main/gifs/sup.gif" width="100%" height="250" alt="Banner">
</p>
