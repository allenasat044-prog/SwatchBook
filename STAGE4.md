# Stage 4: live preview

## One-time Supabase step
SQL Editor → paste `supabase/stage4_preview.sql` → Run (after stage3_browse.sql).
It re-applies table access for logged-in members (safe to repeat) and adds a `has_code` column.

## Code format
Paste either a snippet (just the markup) or a complete HTML page. Style it with Tailwind classes.
Use "Insert starter snippet" in the form for an example. Dark mode: use `dark:` classes; the preview's Dark button turns them on.

## Test checklist
1. Add or edit a template, press "Insert starter snippet" then "Show live preview": a card renders and updates as you type.
2. Save it. On the Templates page the card shows a "Live preview" badge; hover for a moment and it renders over the screenshot.
3. Open the template: the Live preview section works. Switch Desktop / Tablet / Mobile; the frame resizes.
4. Press Dark: `dark:` styles switch on. Press Reload: the frame restarts.
5. "Full page" opens the preview on its own page.
6. Paste a complete HTML page (with <html> and <head>): it still renders.
7. Safety check: put `<a href="https://example.com">x</a>` and `<script>fetch('https://example.com')</script>` in a snippet. The link does nothing, and the browser console shows the request blocked.
8. Offline: the preview stays blank or unstyled (Tailwind is loaded from a CDN).

## Notes
- Previews run in `<iframe sandbox="allow-scripts">` without same-origin access, plus a strict Content-Security-Policy. They cannot read the app, your login or its storage, and cannot make network calls or submit forms.
- Images from https:// addresses are allowed, so a template can show a remote photo. Anyone who opens the preview then loads that image.
- Not supported: React/JSX components, code that calls APIs, localStorage.
- Stage 5 will pass theme CSS into the same preview (`themeCss` in lib/preview.js is already wired).
