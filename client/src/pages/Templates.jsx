import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { screenshotUrl } from '../lib/templates.js';

export default function Templates() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('templates')
      .select(
        'id, title, description, tags, reference_url, screenshot_path, author_id, created_at, category:categories(name), author:profiles(name)'
      )
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError('Could not load templates. Refresh to try again.');
        else setItems(data);
        setLoading(false);
      });
  }, []);

  const canEdit = (t) => user.role === 'admin' || t.author_id === user.id;

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.title}"? This cannot be undone.`)) return;
    setError('');
    const { error } = await supabase.from('templates').delete().eq('id', t.id);
    if (error) {
      setError('Could not delete that template.');
      return;
    }
    if (t.screenshot_path) await supabase.storage.from('screenshots').remove([t.screenshot_path]);
    setItems((list) => list.filter((x) => x.id !== t.id));
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Templates</h1>
          <p className="mt-2 text-muted">Everything your team has saved.</p>
        </div>
        <Link to="/templates/new" className="rounded-md bg-accent px-4 py-2.5 font-medium text-accent-ink">
          Add template
        </Link>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      {loading && <p className="mt-8 text-muted" role="status">Loading templates…</p>}

      {!loading && items.length === 0 && !error && (
        <section className="mt-8 max-w-lg rounded-md border border-dashed border-rule p-6">
          <h2 className="font-display text-xl font-bold">No templates yet</h2>
          <p className="mt-2 text-muted">
            Add the first one: a prompt, a reference link and a screenshot from a design you like.
          </p>
          <Link to="/templates/new" className="mt-4 inline-block font-medium text-accent underline">
            Add a template
          </Link>
        </section>
      )}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((t) => (
          <article key={t.id} className="flex flex-col overflow-hidden rounded-md border border-rule bg-surface">
            {t.screenshot_path ? (
              <img
                src={screenshotUrl(t.screenshot_path)}
                alt={`Screenshot of ${t.title}`}
                loading="lazy"
                className="aspect-video w-full border-b border-rule object-cover"
              />
            ) : (
              <div className="grid aspect-video w-full place-items-center border-b border-rule bg-rule/40 text-sm text-muted">
                No screenshot
              </div>
            )}

            <div className="flex flex-1 flex-col gap-2 p-4">
              <h2 className="font-display text-lg font-bold leading-snug">{t.title}</h2>
              <p className="text-sm text-muted">
                {t.category?.name} by {t.author?.name ?? 'a former member'}
              </p>
              {t.description && <p className="line-clamp-3 text-sm">{t.description}</p>}
              {t.tags.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {t.tags.map((tag) => (
                    <li key={tag} className="rounded-full border border-rule px-2 py-0.5 text-xs text-muted">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-auto flex items-center gap-4 pt-3 text-sm">
                {t.reference_url && (
                  <a href={t.reference_url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent underline">
                    Reference
                  </a>
                )}
                {canEdit(t) && (
                  <>
                    <Link to={`/templates/${t.id}/edit`} className="underline">Edit</Link>
                    <button onClick={() => remove(t)} className="text-danger underline">Delete</button>
                  </>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
