import { supabase } from '../supabase.js';

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id, parent_id, slug, name, sort_order');
  if (error) throw error;
  return data ?? [];
}

// Top-level categories, each with a sorted `children` array.
export function buildTree(rows) {
  const sorted = [...rows].sort(
    (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)
  );
  return sorted
    .filter((r) => !r.parent_id)
    .map((p) => ({ ...p, children: sorted.filter((c) => c.parent_id === p.id) }));
}

// "Hero Sections / 3D"
export function pathName(rows, id) {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const c = byId.get(id);
  if (!c) return '';
  const p = c.parent_id ? byId.get(c.parent_id) : null;
  return p ? `${p.name} / ${c.name}` : c.name;
}

// A parent slug matches itself and its children; a child slug matches only itself.
export function idsForSlug(rows, slug) {
  const node = rows.find((r) => r.slug === slug);
  if (!node) return [];
  return [node.id, ...rows.filter((r) => r.parent_id === node.id).map((r) => r.id)];
}
