import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchCategories, idsForSlug } from '../lib/categories.js';
import { getCode } from '../lib/preview.js';
import { fetchThemes, themeToCss } from '../lib/themes.js';
import { SLOTS, SLOT_KEYS, buildMasterPrompt } from '../lib/kits.js';
import KitPreview from '../components/KitPreview.jsx';

const inputCls =
  'w-full rounded-md border border-rule bg-surface px-3 py-2.5 text-base placeholder:text-muted focus:border-accent';

export default function KitBuilder() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const from = params.get('from');
  const { user } = useAuth();
  const navigate = useNavigate();

  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState('');
  const [kit, setKit] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [themeId, setThemeId] = useState('');
  const [slots, setSlots] = useState({});
  const [shared, setShared] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [rows, setRows] = useState([]);
  const [themes, setThemes] = useState([]);
  const [codes, setCodes] = useState({});

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [promptBusy, setPromptBusy] = useState(false);
  const [copied, setCopied] = useState('');

  const readOnly = Boolean(kit && kit.author_id !== user.id);

  // Load everything the page needs, plus the kit when opening or duplicating one.
  useEffect(() => {
    const sourceId = id || from;
    setReady(false);
    setBlocked('');
    Promise.all([
      supabase.from('templates').select('id, title, category_id, has_code').order('title'),
      fetchCategories().catch(() => []),
      fetchThemes().catch(() => []),
      sourceId ? supabase.from('kits').select('*').eq('id', sourceId).maybeSingle() : Promise.resolve({ data: null }),
    ]).then(([tplRes, cats, ths, kitRes]) => {
      const list = tplRes.data ?? [];
      setTemplates(list);
      setRows(cats);
      setThemes(ths);

      if (tplRes.error) {
        setBlocked(`Could not load templates (${tplRes.error.message}).`);
      } else if (sourceId && !kitRes.data) {
        setBlocked('That kit does not exist, or it is private to someone else.');
      } else if (kitRes.data) {
        const k = kitRes.data;
        const known = new Set(list.map((t) => t.id));
        setKit(id ? k : null);
        setName(id ? k.name : `${k.name} copy`);
        setDescription(k.description ?? '');
        setThemeId(k.theme_id && ths.some((t) => t.id === k.theme_id) ? k.theme_id : '');
        setShared(id ? k.is_shared : false);
        setSlots(
          Object.fromEntries(
            Object.entries(k.slots ?? {}).filter(([key, v]) => SLOT_KEYS.includes(key) && known.has(v))
          )
        );
      }
      setReady(true);
    });
  }, [id, from]);

  // Fetch the code of every chosen template.
  const chosenIds = useMemo(() => [...new Set(Object.values(slots).filter(Boolean))], [slots]);
  useEffect(() => {
    let cancelled = false;
    chosenIds
      .filter((tid) => !(tid in codes))
      .forEach((tid) => getCode(tid).then((c) => !cancelled && setCodes((prev) => ({ ...prev, [tid]: c }))));
    return () => {
      cancelled = true;
    };
  }, [chosenIds]);

  // A generated prompt goes stale as soon as anything changes.
  useEffect(() => setPrompt(''), [slots, themeId, name, description]);

  const theme = themes.find((t) => t.id === themeId);
  const themeCss = useMemo(() => (theme ? themeToCss(theme.tokens, { applyBody: true }) : ''), [theme]);
  const presets = themes.filter((t) => t.is_preset);
  const custom = themes.filter((t) => !t.is_preset);

  const setSlot = (key) => (e) => setSlots({ ...slots, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    const n = name.trim();
    if (n.length < 2 || n.length > 80) return setError('Name needs 2 to 80 characters.');
    if (description.length > 500) return setError('The description is too long (500 characters max).');

    setBusy(true);
    const row = {
      name: n,
      description: description.trim() || null,
      theme_id: themeId || null,
      slots: Object.fromEntries(Object.entries(slots).filter(([, v]) => v)),
      is_shared: shared,
    };

    if (kit) {
      const { error: dbErr } = await supabase.from('kits').update(row).eq('id', kit.id);
      setBusy(false);
      if (dbErr) return setError('Could not save the kit. Try again.');
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } else {
      const { data, error: dbErr } = await supabase.from('kits').insert(row).select('id').single();
      if (dbErr) {
        setBusy(false);
        return setError('Could not save the kit. Try again.');
      }
      navigate(`/playground/${data.id}`, { replace: true });
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete the kit "${kit.name}"? This cannot be undone.`)) return;
    const { error: dbErr } = await supabase.from('kits').delete().eq('id', kit.id);
    if (dbErr) return setError('Could not delete that kit.');
    navigate('/playground');
  };

  const generate = async () => {
    setPromptBusy(true);
    setError('');
    const chosen = SLOTS.filter((s) => slots[s.key]);
    let data = [];
    if (chosen.length) {
      const res = await supabase
        .from('templates')
        .select('id, title, prompt, reference_url')
        .in('id', chosen.map((s) => slots[s.key]));
      if (res.error) {
        setPromptBusy(false);
        return setError('Could not read the template prompts. Try again.');
      }
      data = res.data;
    }
    const byId = new Map(data.map((t) => [t.id, t]));
    const parts = chosen
      .map((s) => {
        const t = byId.get(slots[s.key]);
        return t ? { slotKey: s.key, slotLabel: s.label, title: t.title, url: t.reference_url, prompt: t.prompt } : null;
      })
      .filter(Boolean);
    setPrompt(buildMasterPrompt({ name: name.trim(), description: description.trim(), theme, parts }));
    setPromptBusy(false);
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied('Copied');
    } catch {
      setCopied('Copy failed. Select the text instead.');
    }
    setTimeout(() => setCopied(''), 2000);
  };

  if (!ready) return <p className="text-muted" role="status">Loading kit…</p>;

  if (blocked) {
    return (
      <div>
        <p>{blocked}</p>
        <Link to="/playground" className="mt-4 inline-block font-medium text-accent underline">Back to playground</Link>
      </div>
    );
  }

  const option = (t) => (
    <option key={t.id} value={t.id}>
      {t.title}
      {t.has_code ? '' : ' (no code)'}
    </option>
  );

  return (
    <div>
      <Link to="/playground" className="text-sm text-muted underline">← All kits</Link>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">
        {kit ? (readOnly ? kit.name : 'Edit kit') : 'New kit'}
      </h1>
      {readOnly && (
        <p className="mt-2 text-muted">
          This kit is shared with the team and read-only.{' '}
          <Link to={`/playground/new?from=${kit.id}`} className="font-medium text-accent underline">
            Duplicate it
          </Link>{' '}
          to make your own copy.
        </p>
      )}

      <div className="mt-8 grid gap-8 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <form onSubmit={save} className="space-y-5 self-start">
          <fieldset disabled={readOnly} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="kit-name" className="block text-sm font-medium">Kit name</label>
              <input id="kit-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kit-desc" className="block text-sm font-medium">Description</label>
              <textarea id="kit-desc" rows={2} className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kit-theme" className="block text-sm font-medium">Theme</label>
              <select id="kit-theme" className={inputCls} value={themeId} onChange={(e) => setThemeId(e.target.value)}>
                <option value="">No theme</option>
                {presets.length > 0 && (
                  <optgroup label="Presets">{presets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
                )}
                {custom.length > 0 && (
                  <optgroup label="Team themes">{custom.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
                )}
              </select>
            </div>

            {SLOTS.map((s) => {
              const inCategory = new Set(idsForSlug(rows, s.slug));
              const suggested = templates.filter((t) => inCategory.has(t.category_id));
              const others = templates.filter((t) => !inCategory.has(t.category_id));
              return (
                <div key={s.key} className="space-y-1.5">
                  <label htmlFor={`slot-${s.key}`} className="block text-sm font-medium">{s.label}</label>
                  <select id={`slot-${s.key}`} className={inputCls} value={slots[s.key] ?? ''} onChange={setSlot(s.key)}>
                    <option value="">None</option>
                    {suggested.length > 0 && <optgroup label="Suggested">{suggested.map(option)}</optgroup>}
                    {others.length > 0 && <optgroup label="Other templates">{others.map(option)}</optgroup>}
                  </select>
                </div>
              );
            })}

            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} className="mt-1" />
              <span>
                <span className="font-medium">Share with the team</span>
                <span className="block text-muted">Others can view and duplicate this kit. Only you can edit it.</span>
              </span>
            </label>
          </fieldset>

          {error && <p role="alert" className="text-sm text-danger">{error}</p>}

          {!readOnly && (
            <div className="flex flex-wrap items-center gap-3">
              <button disabled={busy} className="rounded-md bg-accent px-5 py-2.5 font-medium text-accent-ink disabled:opacity-60">
                {busy ? 'Saving…' : kit ? 'Save kit' : 'Create kit'}
              </button>
              {kit && (
                <button type="button" onClick={remove} className="text-sm text-danger underline">Delete kit</button>
              )}
              <span role="status" className="text-sm text-muted">{saved && 'Saved'}</span>
            </div>
          )}
        </form>

        <div className="min-w-0">
          <h2 className="mb-3 font-display text-xl font-bold">Preview</h2>
          <KitPreview slots={slots} codes={codes} themeCss={themeCss} themeDark={theme?.mode === 'dark'} />

          <section className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">Master prompt</h2>
              <div className="flex items-center gap-3 text-sm">
                <span role="status" className="text-muted">{copied}</span>
                {prompt && (
                  <button type="button" onClick={copyPrompt} className="rounded-md border border-rule px-3 py-2 hover:bg-rule/60">
                    Copy
                  </button>
                )}
                <button
                  type="button"
                  onClick={generate}
                  disabled={promptBusy}
                  className="rounded-md bg-accent px-4 py-2 font-medium text-accent-ink disabled:opacity-60"
                >
                  {promptBusy ? 'Generating…' : 'Generate master prompt'}
                </button>
              </div>
            </div>
            {prompt ? (
              <textarea
                readOnly
                value={prompt}
                rows={18}
                aria-label="Master prompt"
                className="mt-3 w-full rounded-md border border-rule bg-surface p-4 font-mono text-sm"
              />
            ) : (
              <p className="mt-3 text-sm text-muted">
                Pick your parts and a theme, then generate one prompt that tells Claude how to build them together.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
