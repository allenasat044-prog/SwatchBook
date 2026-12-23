-- Swatchbook: shows which setup steps are missing. Paste into SQL Editor and run any time.
-- Every row should say true. Run the SQL file named in the row for any false.
select 'stage2_templates.sql: templates table' as item, to_regclass('public.templates') is not null as ok
union all select 'stage3_browse.sql: favorites table', to_regclass('public.favorites') is not null
union all select 'stage4_preview.sql: has_code column', exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'templates' and column_name = 'has_code')
union all select 'stage4_preview.sql: members can read templates', has_table_privilege('authenticated', 'public.templates', 'select')
union all select 'stage5_themes.sql: themes table', to_regclass('public.themes') is not null
union all select 'stage6_playground.sql: kits table', to_regclass('public.kits') is not null
union all select 'stage8_links.sql: link_checks table', to_regclass('public.link_checks') is not null
union all select 'stage9_video.sql: preview_path column', exists (
  select 1 from information_schema.columns
  where table_schema = 'public' and table_name = 'templates' and column_name = 'preview_path')
union all select 'stage10_comments.sql: comments table', to_regclass('public.comments') is not null;
