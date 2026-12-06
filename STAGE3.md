# Stage 3: categories, browse, search, favorites

## One-time Supabase step
SQL Editor → paste `supabase/stage3_browse.sql` → Run (after stage2_templates.sql).
Adds 7 more top-level categories (17 in total), about 70 sub-categories, the favorites table and the copy counter.

## Test checklist
1. Templates page: category list on the left with counts; click a parent to see its sub-categories.
2. Pick a sub-category: only its templates show. Pick a parent: its templates plus its children's.
3. Type in search: results update after a short pause and the address bar gains ?q=. Back button restores the previous view.
4. Click a tag on a card: filters by that tag; click the tag chip to remove it.
5. Sort by Most copied, Newest, A to Z.
6. Save a template with the star, then switch on "Saved only".
7. Open a template, press Copy prompt, paste somewhere: the prompt is on the clipboard and the count goes up.
8. Add or edit a template: the category menu now shows sub-categories grouped under their parent.
9. Mobile width: categories sit in a collapsible "Categories" box above the grid.

## Notes
- Search matches title and description, plus exact single-word tags.
- Category counts are loaded once per visit and ignore other filters.
- Any member can press Copy and raise the counter; it is a popularity hint, not a security feature.
