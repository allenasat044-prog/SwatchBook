# Stage 6: the playground

## Before anything else: check your setup
SQL Editor → paste `supabase/check_setup.sql` → Run. Every row must say true.
If a row says false, run the SQL file it names (in order: stage4_preview.sql, stage5_themes.sql), then check again.
Two errors seen earlier ("Could not load templates" and "Could not load themes") mean stage4_preview.sql and stage5_themes.sql had not been run yet.

## Then run the new SQL
SQL Editor → paste `supabase/stage6_playground.sql` → Run.

## What a kit is
A kit is a name, a theme and up to five parts: Loading screen, Landing page, Login page, Dashboard, Navbar.
Each part is one of your templates. Kits are private to you until you tick "Share with the team".

## The preview
Switch between Landing, Login and Dashboard; the real templates are shown with the chosen theme.
The navbar sits above the landing page and the dashboard, not the login page.
The loading screen plays for a couple of seconds when chosen, and again with "Replay loading".
Templates that use the sb- classes change with the theme; others keep their own colors.

## Master prompt
"Generate master prompt" writes one prompt for Claude: the theme's tokens, every part's own prompt and reference link,
and how the parts fit together. Copy it into Claude or another AI coding tool.

## Test checklist
1. Playground → New kit. Name it, pick a theme and a template for Landing: the preview appears.
2. Add Navbar, Login, Dashboard and Loading templates (use the "Suggested" group first). Switch pages and devices.
3. Press "Replay loading": the loading screen covers the preview for about 2.5 seconds.
4. Change the theme: templates with sb- classes restyle.
5. Generate master prompt, read it, press Copy and paste it somewhere.
6. Save. The kit appears under "Your kits". Reopen it: everything is restored.
7. Tick "Share with the team" and save. A second account sees it under "Shared with the team", can view and duplicate it, but cannot edit it.
8. Duplicate a kit: a new kit opens with "copy" in the name.
9. Delete a template used by a kit, then open the kit: that slot is simply empty.

## Notes
- A kit stores which templates it uses, not copies of them. Editing a template changes every kit that uses it.
- Templates without code can be chosen, but show "no code to preview".
- Private kits are hidden from everyone else, admins included. Admins can delete shared kits.
- Sidebar fix: "Log out" and the name no longer squeeze together.
