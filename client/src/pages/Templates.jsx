import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { buildTree, fetchCategories, idsForSlug, pathName } from '../lib/categories.js';
import { useFavorites } from '../lib/favorites.js';
import CategorySidebar from '../components/CategorySidebar.jsx';
import TemplateCard from '../components/TemplateCard.jsx';

const PAGE = 24;
const NIL = '00000000-0000-0000-0000-000000000000';
const SELECT =
  'id, title, description, tags, screenshot_path, copy_count, category_id, has_code, preview_path, author:profiles!author_id(name)';
const SORTS = {
  newest: ['created_at', false],
  oldest: ['created_at', true],
  copied: ['copy_count', false],
  az: ['title', true],
  discussed: ['comment_count', false],
};

export default function Templates() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? '';
  const tag = params.get('tag') ?? '';
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'newest';
  const onlyFav = params.get('fav') === '1';

  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState({});
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(PAGE);
  const [search, setSearch] = useState(q);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const favs = useFavorites();

  const tree = useMemo(() => buildTree(rows), [rows]);
  const favKey = onlyFav ? [...favs.ids].sort().join(',') : '';
  const filtered = Boolean(q || cat || tag || onlyFav);
  const grandTotal = Object.values(counts).reduce((a, b) => a + b, 0);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  // Categories and per-category counts, once.
  useEffect(() => {
    fetchCategories().then(setRows).catch(() => setError('Could not load categories.'));
    supabase
      .from('templates')
      .select('category_id')
      .then(({ data }) => {
        const c = {};
        (data ?? []).forEach((r) => (c[r.category_id] = (c[r.category_id] || 0) + 1));
        setCounts(c);
      });
  }, []);

  // Keep the box in sync with the URL (back button), and write typing to the URL after a pause.
  useEffect(() => setSearch(q), [q]);
  useEffect(() => {
    if (search.trim() === q) return;
    const timer = setTimeout(() => update({ q: search.trim() }), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => setLimit(PAGE), [q, cat, tag, sort, onlyFav]);

  useEffect(() => {
    if (onlyFav && !favs.ready) return;
    if (cat && rows.length === 0) return;

    let cancelled = false;
    setLoading(true);

    let query = supabase.from('templates').select(SELECT, { count: 'exact' });

    if (cat) {
      const ids = idsForSlug(rows, cat);
      query = query.in('category_id', ids.length ? ids : [NIL]);
    }
    if (tag) query = query.contains('tags', [tag]);
    if (onlyFav) {
      const list = [...favs.ids];
      query = query.in('id', list.length ? list : [NIL]);
    }
    const term = q.replace(/[,()*%\\"{}]/g, ' ').trim();
    if (term) {
      const parts = [`title.ilike.*${term}*`, `description.ilike.*${term}*`];
      if (!/\s/.test(term)) parts.push(`tags.cs.{${term.toLowerCase()}}`);
      query = query.or(parts.join(','));
    }

    const [col, asc] = SORTS[sort];
    query = query.order(col, { ascending: asc });
    if (col.endsWith('_count')) query = query.order('created_at', { ascending: false });

    query.range(0, limit - 1).then(({ data, error, count }) => {
      if (cancelled) return;
      if (error) {
        setError(`Could not load templates (${error.message}). If this mentions preview_path, run stage9_video.sql in Supabase.`);
      } else {
        setError('');
        setItems(data);
        setTotal(count ?? data.length);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [q, cat, tag, sort, onlyFav, limit, rows, favKey, favs.ready]);

  const heading = cat
    ? pathName(rows, rows.find((r) => r.slug === cat)?.id) || 'Templates'
    : 'All templates';

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">{heading}</h1>
          <p className="mt-2 text-muted" role="status">
            {loading && items.length === 0
              ? 'Loading…'
              : `${total} ${total === 1 ? 'template' : 'templates'}`}
          </p>
        </div>
        <Link to="/templates/new" className="rounded-md bg-accent px-4 py-2.5 font-medium text-accent-ink">
          Add template
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label htmlFor="search" className="sr-only">Search templates</label>
        <input
          id="search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search titles and descriptions"
          className="min-w-0 flex-1 rounded-md border border-rule bg-surface px-3 py-2.5 placeholder:text-muted focus:border-accent sm:max-w-sm"
        />

        <label htmlFor="sort" className="sr-only">Sort by</label>
        <select
          id="sort"
          value={sort}
          onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })}
          className="rounded-md border border-rule bg-surface px-3 py-2.5"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="copied">Most copied</option>
          <option value="az">A to Z</option>
          <option value="discussed">Most discussed</option>
        </select>

        <button
          onClick={() => update({ fav: onlyFav ? '' : '1' })}
          aria-pressed={onlyFav}
          className={`rounded-md border px-3 py-2.5 ${
            onlyFav ? 'border-accent bg-accent text-accent-ink' : 'border-rule bg-surface hover:bg-rule/60'
          }`}
        >
          {onlyFav ? '★ Saved only' : '☆ Saved only'}
        </button>

        {tag && (
          <button
            onClick={() => update({ tag: '' })}
            className="rounded-full border border-rule bg-surface px-3 py-1.5 text-sm hover:bg-rule/60"
            aria-label={`Remove tag filter ${tag}`}
          >
            Tag: {tag} ✕
          </button>
        )}
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[14rem_1fr]">
        <CategorySidebar
          tree={tree}
          counts={counts}
          total={grandTotal}
          active={cat}
          onSelect={(slug) => update({ cat: slug })}
        />

        <div>
          {!loading && items.length === 0 && !error && (
            <section className="max-w-lg rounded-md border border-dashed border-rule p-6">
              {filtered ? (
                <>
                  <h2 className="font-display text-xl font-bold">Nothing matches</h2>
                  <p className="mt-2 text-muted">Try fewer filters or a different search.</p>
                  <button onClick={() => setParams({}, { replace: true })} className="mt-4 font-medium text-accent underline">
                    Clear all filters
                  </button>
                </>
              ) : (
                <>
                  <h2 className="font-display text-xl font-bold">No templates yet</h2>
                  <p className="mt-2 text-muted">
                    Add the first one: a prompt, a reference link and a screenshot from a design you like.
                  </p>
                  <Link to="/templates/new" className="mt-4 inline-block font-medium text-accent underline">
                    Add a template
                  </Link>
                </>
              )}
            </section>
          )}

          <div className={`grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
            {items.map((t) => (
              <TemplateCard
                key={t.id}
                t={t}
                categoryPath={pathName(rows, t.category_id)}
                isFav={favs.ids.has(t.id)}
                onToggleFav={favs.toggle}
                onTag={(tg) => update({ tag: tg })}
              />
            ))}
          </div>

          {items.length < total && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setLimit((l) => l + PAGE)}
                className="rounded-md border border-rule px-5 py-2.5 hover:bg-rule/60"
              >
                Show more
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
