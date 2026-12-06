# Stage 2: templates, categories, screenshots

## One-time Supabase step
SQL Editor → paste `supabase/stage2_templates.sql` → Run. It creates the `categories` table (10 starting categories),
the `templates` table, Row Level Security, and a public `screenshots` storage bucket.

## Test checklist
1. Templates page shows the empty state.
2. Add a template with all fields and a screenshot: it appears as a card.
3. Add one with only title, category and prompt: it shows "No screenshot".
4. Try a bad reference link (no https://) and a 6 MB image: clear error messages.
5. Edit a template and replace its screenshot: the new image shows.
6. Second account: can see everyone's templates, can edit/delete only its own. Admin can edit/delete any.
7. Delete a template: the card disappears and the image is removed from the bucket (Storage → screenshots).

## Notes
- Code is stored as text only. Nothing runs it in this stage. Stage 4 renders it in a sandboxed iframe.
- Screenshots are in a public bucket under unguessable file names; anyone holding an image URL can open it.
