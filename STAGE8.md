# Stage 8: link checker bot

A GitHub Actions job checks every template's reference link each Monday at 09:00 IST (or on demand).

## One-time setup
1. Supabase SQL Editor: run `supabase/stage8_links.sql`.
2. GitHub repo → Settings → Secrets and variables → Actions → add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
   The service_role key goes only here. Never put it in `client/.env` or commit it.
3. Actions tab → Check links → Run workflow.

## Results
- Template page: "Link working", "Link broken" or "Could not verify link".
- Dashboard: list of broken links.
- A run turns red when any link is broken.

"Could not verify" means the site refused the bot or timed out. A site that shows its own "not found" page with status 200 counts as working.
