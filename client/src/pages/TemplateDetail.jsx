import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchCategories, pathName } from '../lib/categories.js';
import { useFavorites } from '../lib/favorites.js';
import { screenshotUrl } from '../lib/templates.js';
import Comments from '../components/Comments.jsx';
import PreviewVideo from '../components/PreviewVideo.jsx';

export default function TemplateDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const favs = useFavorites();

  const [t, setT] = useState(null);
  const [path, setPath] = useState('');
  const [loading, setLoading] = useState(true);
  const [copyState, setCopyState] = useState('idle');
  const [error, setError] = useState('');
  const [link, setLink] = useState(null);

  useEffect(() => {
    setLink(null);
    supabase.from('link_checks').select('url, state, checked_at').eq('template_id', id).maybeSingle()
      .then(({ data }) => setLink(data));
  }, [id]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      supabase.from('templates').select('*, author:profiles!author_id(name)').eq('id', id).maybeSingle(),
      fetchCategories().catch(() => []),
    ]).then(([{ data }, rows]) => {
      setT(data);
      if (data) setPath(pathName(rows, data.category_id));
      setLoading(false);
    });
  }, [id]);

  if (loading) return <p className="text-muted" role="status">Loading template…</p>;

  if (!t) {
    return (
      <div>
        <p>That template does not exist, or it was deleted.</p>
        <Link to="/templates" className="mt-4 inline-block font-medium text-accent underline">
          Back to templates
        </Link>
      </div>
    );
  }

  const canEdit = user.role === 'admin' || t.author_id === user.id;
  const isFav = favs.ids.has(t.id);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(t.prompt);
    } catch {
      setCopyState('failed');
      return;
    }
    setCopyState('copied');
    setTimeout(() => setCopyState('idle'), 2000);
    const { data } = await supabase.rpc('increment_copy_count', { template_id: t.id });
    if (typeof data === 'number') setT((prev) => ({ ...prev, copy_count: data }));
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${t.title}"? This cannot be undone.`)) return;
    const { error } = await supabase.from('templates').delete().eq('id', t.id);
    if (error) {
      setError('Could not delete that template.');
      return;
    }
    if (t.preview_path) await supabase.storage.from('previews').remove([t.preview_path]);
    if (t.screenshot_path) await supabase.storage.from('screenshots').remove([t.screenshot_path]);
    navigate('/templates');
  };

  return (
    <article className="max-w-3xl">
      <Link to="/templates" className="text-sm text-muted underline">← All templates</Link>

      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">{t.title}</h1>
      <p className="mt-2 text-muted">
        {path} · by {t.author?.name ?? 'a former member'} · {new Date(t.created_at).toLocaleDateString()}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
        <button
          onClick={() => favs.toggle(t.id)}
          aria-pressed={isFav}
          className={`rounded-md border px-3 py-2 ${
            isFav ? 'border-accent bg-accent text-accent-ink' : 'border-rule hover:bg-rule/60'
          }`}
        >
          {isFav ? '★ Saved' : '☆ Save'}
        </button>
        {t.reference_url && (
          <a href={t.reference_url} target="_blank" rel="noopener noreferrer" className="font-medium text-accent underline">
            Open reference
          </a>
        )}
        {link && link.url === t.reference_url && (
          <span className={link.state === 'broken' ? 'text-danger' : 'text-muted'}>
            {{ ok: 'Link working', broken: 'Link broken', unsure: 'Could not verify link' }[link.state]}
            {' · checked '}
            {new Date(link.checked_at).toLocaleDateString()}
          </span>
        )}
        {canEdit && (
          <>
            <Link to={`/templates/${t.id}/edit`} className="underline">Edit</Link>
            <button onClick={remove} className="text-danger underline">Delete</button>
          </>
        )}
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}

      {t.preview_path ? (
        <PreviewVideo
          path={t.preview_path}
          poster={screenshotUrl(t.screenshot_path)}
          title={`Preview of ${t.title}`}
          className="mt-6 w-full rounded-md border border-rule"
        />
      ) : t.screenshot_path && (
        <img
          src={screenshotUrl(t.screenshot_path)}
          alt={`Screenshot of ${t.title}`}
          className="mt-6 w-full rounded-md border border-rule"
        />
      )}

      {t.description && <p className="mt-6 whitespace-pre-line">{t.description}</p>}

      {t.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {t.tags.map((tag) => (
            <li key={tag}>
              <Link
                to={`/templates?tag=${encodeURIComponent(tag)}`}
                className="rounded-full border border-rule px-2.5 py-0.5 text-xs text-muted hover:bg-rule/60"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold">Prompt</h2>
          <div className="flex items-center gap-3">
            <span role="status" className="text-sm text-muted">
              {copyState === 'copied' && 'Copied'}
              {copyState === 'failed' && 'Copy failed. Select the text instead.'}
            </span>
            <button onClick={copy} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-ink">
              Copy prompt
            </button>
          </div>
        </div>
        <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap rounded-md border border-rule bg-surface p-4 font-mono text-sm">
          {t.prompt}
        </pre>
        <p className="mt-2 text-sm text-muted">
          Copied {t.copy_count} {t.copy_count === 1 ? 'time' : 'times'} by the team.
        </p>
      </section>

      {t.code_html && (
        <details className="mt-8 rounded-md border border-rule bg-surface">
          <summary className="cursor-pointer px-4 py-3 font-medium">View code</summary>
          <pre className="max-h-96 overflow-auto border-t border-rule p-4 font-mono text-sm">{t.code_html}</pre>
        </details>
      )}

      <Comments templateId={t.id} />
    </article>
  );
}
