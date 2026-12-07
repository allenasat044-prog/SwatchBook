import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { HELPER_DOC, SAMPLE_SNIPPET, TOKENS, mergeTokens, themeToCss } from '../lib/themes.js';
import PreviewFrame from '../components/PreviewFrame.jsx';

const SWATCH_KEYS = ['--sb-bg', '--sb-surface', '--sb-text', '--sb-primary'];

function ThemeCard({ theme, canEdit, onDelete }) {
  const css = useMemo(() => themeToCss(theme.tokens, { applyBody: true }), [theme]);
  const tokens = useMemo(() => mergeTokens(theme.tokens), [theme]);

  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-rule bg-surface">
      <div className="border-b border-rule">
        <PreviewFrame
          code={SAMPLE_SNIPPET}
          device="card"
          themeCss={css}
          dark={theme.mode === 'dark'}
          bare
          interactive={false}
          title={`${theme.name} theme sample`}
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-bold leading-snug">{theme.name}</h2>
          <span className="shrink-0 rounded-full border border-rule px-2 py-0.5 text-xs text-muted">
            {theme.mode === 'dark' ? 'Dark' : 'Light'}
          </span>
        </div>
        <ul className="flex gap-1.5" aria-label="Main colors">
          {SWATCH_KEYS.map((k) => (
            <li key={k} title={TOKENS.find((t) => t.key === k)?.label}
              className="size-6 rounded-full border border-rule" style={{ background: tokens[k] }} />
          ))}
        </ul>
        {theme.description && <p className="text-sm">{theme.description}</p>}
        <p className="text-sm text-muted">
          {theme.is_preset ? 'Preset' : `By ${theme.author?.name ?? 'a former member'}`}
        </p>
        <div className="mt-auto flex items-center gap-4 pt-2 text-sm">
          <Link to={`/themes/new?from=${theme.id}`} className="underline">Duplicate</Link>
          {canEdit && (
            <>
              <Link to={`/themes/${theme.id}/edit`} className="underline">Edit</Link>
              <button onClick={() => onDelete(theme)} className="text-danger underline">Delete</button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Themes() {
  const { user } = useAuth();
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('themes')
      .select('*, author:profiles(name)')
      .order('is_preset', { ascending: false })
      .order('name')
      .then(({ data, error }) => {
        if (error) setError(`Could not load themes (${error.message}). Check that stage5_themes.sql has been run.`);
        else setThemes(data);
        setLoading(false);
      });
  }, []);

  const canEdit = (t) => user.role === 'admin' || (!t.is_preset && t.author_id === user.id);

  const remove = async (t) => {
    if (!window.confirm(`Delete the theme "${t.name}"? This cannot be undone.`)) return;
    setError('');
    const { error } = await supabase.from('themes').delete().eq('id', t.id);
    if (error) {
      setError('Could not delete that theme.');
      return;
    }
    setThemes((list) => list.filter((x) => x.id !== t.id));
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Themes</h1>
          <p className="mt-2 text-muted">Colors, fonts, corners and shadows you can apply to any template preview.</p>
        </div>
        <Link to="/themes/new" className="rounded-md bg-accent px-4 py-2.5 font-medium text-accent-ink">
          New theme
        </Link>
      </div>

      <details className="mt-6 max-w-3xl rounded-md border border-rule bg-surface">
        <summary className="cursor-pointer px-4 py-3 font-medium">How to make a template theme-ready</summary>
        <div className="space-y-3 border-t border-rule p-4 text-sm">
          <p>
            Add these classes next to your Tailwind classes. They read the chosen theme, so the same template
            can look different in each one.
          </p>
          <table className="w-full text-left">
            <tbody>
              {HELPER_DOC.map(([cls, what]) => (
                <tr key={cls} className="border-b border-rule last:border-0">
                  <td className="py-1.5 pr-4 font-mono">{cls}</td>
                  <td className="py-1.5 text-muted">{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Example: <code className="font-mono">{'<button class="sb-primary sb-radius px-4 py-2">Save</button>'}</code>
          </p>
          <p className="text-muted">
            Prefer raw values? Tailwind works too: <code className="font-mono">bg-[color:var(--sb-primary)]</code>,{' '}
            <code className="font-mono">rounded-[var(--sb-radius)]</code>. Keep the <code className="font-mono">color:</code>{' '}
            hint on colors so Tailwind reads them as colors.
          </p>
        </div>
      </details>

      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      {loading && <p className="mt-8 text-muted" role="status">Loading themes…</p>}

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {themes.map((t) => (
          <ThemeCard key={t.id} theme={t} canEdit={canEdit(t)} onDelete={remove} />
        ))}
      </div>
    </div>
  );
}
