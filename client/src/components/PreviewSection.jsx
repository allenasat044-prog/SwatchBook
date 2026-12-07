import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DEVICES } from '../lib/preview.js';
import { fetchThemes, themeToCss } from '../lib/themes.js';
import PreviewFrame from './PreviewFrame.jsx';

const SIZES = ['desktop', 'tablet', 'mobile'];

export default function PreviewSection({ code, id, full = false }) {
  const [device, setDevice] = useState('desktop');
  const [dark, setDark] = useState(false);
  const [run, setRun] = useState(0); // bump to reload the frame
  const [themes, setThemes] = useState([]);
  const [themeId, setThemeId] = useState('');
  const selectId = useId();

  useEffect(() => {
    fetchThemes().then(setThemes).catch(() => {});
  }, []);

  const theme = themes.find((t) => t.id === themeId);
  const themeCss = useMemo(
    () => (theme ? themeToCss(theme.tokens, { applyBody: true }) : ''),
    [theme]
  );
  const darkDisabled = theme?.mode === 'dark';
  const effectiveDark = dark || darkDisabled;
  const presets = themes.filter((t) => t.is_preset);
  const custom = themes.filter((t) => !t.is_preset);

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">Live preview</h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <div role="group" aria-label="Device size" className="flex rounded-md border border-rule bg-surface p-0.5">
            {SIZES.map((key) => (
              <button
                key={key}
                onClick={() => setDevice(key)}
                aria-pressed={device === key}
                className={`rounded px-3 py-1 ${device === key ? 'bg-accent text-accent-ink' : 'hover:bg-rule/60'}`}
              >
                {DEVICES[key].label}
              </button>
            ))}
          </div>

          {themes.length > 0 && (
            <>
              <label htmlFor={selectId} className="sr-only">Theme</label>
              <select
                id={selectId}
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
                className="rounded-md border border-rule bg-surface px-3 py-1.5"
              >
                <option value="">No theme</option>
                {presets.length > 0 && (
                  <optgroup label="Presets">
                    {presets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </optgroup>
                )}
                {custom.length > 0 && (
                  <optgroup label="Team themes">
                    {custom.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </optgroup>
                )}
              </select>
            </>
          )}

          <button
            onClick={() => setDark((v) => !v)}
            aria-pressed={effectiveDark}
            disabled={darkDisabled}
            className={`rounded-md border px-3 py-1.5 disabled:opacity-60 ${
              effectiveDark ? 'border-accent bg-accent text-accent-ink' : 'border-rule bg-surface hover:bg-rule/60'
            }`}
          >
            Dark
          </button>
          <button onClick={() => setRun((n) => n + 1)} className="rounded-md border border-rule bg-surface px-3 py-1.5 hover:bg-rule/60">
            Reload
          </button>
          {!full && (
            <Link to={`/templates/${id}/preview`} className="font-medium text-accent underline">
              Full page
            </Link>
          )}
        </div>
      </div>

      <div className="mt-3">
        <PreviewFrame key={run} code={code} device={device} dark={effectiveDark} themeCss={themeCss} />
      </div>
      <p className="mt-2 text-sm text-muted">
        Runs in an isolated sandbox. Needs an internet connection for Tailwind. Links and forms are switched off.
        Templates that use the <code>sb-</code> classes follow the chosen theme.
      </p>
    </section>
  );
}
