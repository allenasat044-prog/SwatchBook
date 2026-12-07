import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { DEFAULT_TOKENS, SAMPLE_SNIPPET, TOKENS, mergeTokens, safeValue, themeToCss } from '../lib/themes.js';
import PreviewFrame from '../components/PreviewFrame.jsx';

const inputCls =
  'w-full rounded-md border border-rule bg-surface px-3 py-2.5 text-base placeholder:text-muted focus:border-accent';
const HEX = /^#[0-9a-fA-F]{6}$/;

export default function ThemeEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const from = params.get('from');
  const { user } = useAuth();
  const navigate = useNavigate();
  const editing = Boolean(id);

  const [loading, setLoading] = useState(Boolean(id || from));
  const [blocked, setBlocked] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState('light');
  const [tokens, setTokens] = useState({ ...DEFAULT_TOKENS });
  const [previewCss, setPreviewCss] = useState(() => themeToCss(DEFAULT_TOKENS, { applyBody: true }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sourceId = id || from;
    if (!sourceId) return;
    supabase
      .from('themes')
      .select('*')
      .eq('id', sourceId)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) {
          setBlocked('That theme does not exist, or it was deleted.');
        } else if (editing && !(user.role === 'admin' || (!data.is_preset && data.author_id === user.id))) {
          setBlocked('You can only edit themes you created. Duplicate it to make your own copy.');
        } else {
          setName(editing ? data.name : `${data.name} copy`);
          setDescription(data.description ?? '');
          setMode(data.mode);
          setTokens(mergeTokens(data.tokens));
        }
        setLoading(false);
      });
  }, [id, from]);

  useEffect(() => {
    const timer = setTimeout(() => setPreviewCss(themeToCss(tokens, { applyBody: true })), 250);
    return () => clearTimeout(timer);
  }, [tokens]);

  const setToken = (key) => (e) => setTokens({ ...tokens, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    const n = name.trim();
    if (n.length < 2 || n.length > 60) return setError('Name needs 2 to 60 characters.');
    if (description.length > 300) return setError('The description is too long (300 characters max).');
    const bad = TOKENS.find(({ key }) => !safeValue(tokens[key]));
    if (bad) {
      return setError(
        `${bad.label} has an invalid value. Use plain CSS values like #1e90ff, 12px or 'Inter', sans-serif.`
      );
    }

    setBusy(true);
    const row = {
      name: n,
      description: description.trim() || null,
      mode,
      tokens: Object.fromEntries(TOKENS.map(({ key }) => [key, safeValue(tokens[key])])),
    };
    const { error: dbErr } = editing
      ? await supabase.from('themes').update(row).eq('id', id)
      : await supabase.from('themes').insert(row);
    if (dbErr) {
      setError(
        dbErr.code === '23505'
          ? 'A preset with that name already exists. Pick another name.'
          : 'Could not save the theme. Check the fields and try again.'
      );
      setBusy(false);
      return;
    }
    navigate('/themes');
  };

  if (loading) return <p className="text-muted" role="status">Loading theme…</p>;

  if (blocked) {
    return (
      <div>
        <p>{blocked}</p>
        <Link to="/themes" className="mt-4 inline-block font-medium text-accent underline">Back to themes</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight">{editing ? 'Edit theme' : 'New theme'}</h1>
      <p className="mb-8 mt-2 text-muted">Change a value and the preview updates.</p>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <form onSubmit={submit} className="max-w-xl space-y-6">
          <div className="space-y-1.5">
            <label htmlFor="theme-name" className="block text-sm font-medium">Name</label>
            <input id="theme-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="theme-desc" className="block text-sm font-medium">Description</label>
            <input id="theme-desc" className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="theme-mode" className="block text-sm font-medium">Mode</label>
            <select id="theme-mode" className={inputCls} value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="light">Light</option>
              <option value="dark">Dark (turns on dark: classes in previews)</option>
            </select>
          </div>

          <fieldset className="space-y-3">
            <legend className="mb-1 text-sm font-medium">Tokens</legend>
            {TOKENS.map(({ key, label, type }) => (
              <div key={key} className="grid grid-cols-[8rem_1fr] items-center gap-3">
                <label htmlFor={`tok${key}`} className="text-sm">{label}</label>
                <div className="flex items-center gap-2">
                  {type === 'color' && HEX.test(tokens[key]) && (
                    <input
                      type="color"
                      aria-label={`${label} picker`}
                      value={tokens[key]}
                      onChange={setToken(key)}
                      className="h-9 w-10 shrink-0 cursor-pointer rounded border border-rule bg-surface p-0.5"
                    />
                  )}
                  <input
                    id={`tok${key}`}
                    value={tokens[key]}
                    onChange={setToken(key)}
                    spellCheck={false}
                    className={`${inputCls} py-2 font-mono text-sm`}
                  />
                </div>
              </div>
            ))}
            <p className="text-sm text-muted">
              Fonts load from Google Fonts by name, for example 'Space Grotesk', system-ui, sans-serif.
            </p>
          </fieldset>

          {error && <p role="alert" className="text-sm text-danger">{error}</p>}

          <div className="flex items-center gap-3">
            <button disabled={busy} className="rounded-md bg-accent px-5 py-2.5 font-medium text-accent-ink disabled:opacity-60">
              {busy ? 'Saving…' : editing ? 'Save changes' : 'Create theme'}
            </button>
            <Link to="/themes" className="rounded-md border border-rule px-5 py-2.5 hover:bg-rule/60">Cancel</Link>
          </div>
        </form>

        <aside className="self-start lg:sticky lg:top-6" aria-label="Live theme preview">
          <PreviewFrame code={SAMPLE_SNIPPET} device="card" themeCss={previewCss} dark={mode === 'dark'} title="Theme preview" />
        </aside>
      </div>
    </div>
  );
}
