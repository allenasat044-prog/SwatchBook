# Stage 5: themes

## One-time Supabase step
SQL Editor → paste `supabase/stage5_themes.sql` → Run (after stage4_preview.sql).
Creates the `themes` table, its security rules and six presets: Swatchbook Light, Midnight, Glass, Paper, Brutalist, Forest.

## How themes work
A theme is eleven design tokens: background, surface, text, muted text, border, primary, text on primary,
corner radius, shadow, body font and heading font. In a preview they become CSS variables (`--sb-bg`, `--sb-primary`, ...).
Templates follow a theme when they use the ready-made classes: `sb-bg`, `sb-surface`, `sb-text`, `sb-muted`, `sb-border`,
`sb-primary`, `sb-primary-text`, `sb-radius`, `sb-shadow`, `sb-font-body`, `sb-font-heading`.
Tailwind raw values also work: `bg-[color:var(--sb-primary)]`, `rounded-[var(--sb-radius)]`.
Templates without these classes keep their own colors, which is fine.

## Test checklist
1. Themes page: six preset cards, each showing a live sample in its own colors and fonts.
2. Open "How to make a template theme-ready" and read the class list.
3. Duplicate "Brutalist", change the primary color with the picker, rename it, save. The preview updates as you type.
4. Open any template with code. Pick each theme in the Theme menu: a template using `sb-` classes changes; one without them does not.
5. Pick a dark theme: the Dark button turns on and locks.
6. Enter a bad value (for example `url(x)` in Background): a clear error names the token.
7. Second account: can edit and delete only its own themes; presets show no Edit or Delete. Admin can edit any, including presets.

## Notes
- Fonts load by name from Google Fonts and need internet. A font with no 400 or 700 weight may fail to load; the fallback font shows instead.
- Token values accept plain CSS only (colors, lengths, shadows, font names); anything else is rejected.
- The starter snippet from Stage 4 does not use the sb- classes. Try pasting the sample from the Themes guide to see a themed template.
