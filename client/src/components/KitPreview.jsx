import { useEffect, useState } from 'react';
import { DEVICES } from '../lib/preview.js';
import { NAVBAR_ON, PAGES } from '../lib/kits.js';
import PreviewFrame from './PreviewFrame.jsx';

const PAGE_LABELS = { landing: 'Landing', login: 'Login', dashboard: 'Dashboard' };
const SIZES = ['desktop', 'tablet', 'mobile'];

// Stacks the real templates: navbar on top, the chosen page below, loading screen as a short intro.
export default function KitPreview({ slots, codes, themeCss, themeDark }) {
  const available = PAGES.filter((p) => slots[p]);
  const [page, setPage] = useState('landing');
  const [device, setDevice] = useState('desktop');
  const [dark, setDark] = useState(false);
  const [replay, setReplay] = useState(0);
  const [showLoading, setShowLoading] = useState(false);

  const current = available.includes(page) ? page : available[0];
  const d = DEVICES[device];
  const navH = device === 'mobile' ? 72 : 96;
  const effectiveDark = dark || themeDark;

  const loaded = (id) => id in codes;
  const pageId = current ? slots[current] : '';
  const pageCode = pageId ? codes[pageId] : '';
  const navId = current && NAVBAR_ON[current] ? slots.navbar : '';
  const navCode = navId ? codes[navId] : '';
  const loadCode = slots.loading ? codes[slots.loading] : '';

  // Play the loading screen when it is first chosen, and whenever Replay is pressed.
  useEffect(() => {
    if (!loadCode) return;
    setShowLoading(true);
    const timer = setTimeout(() => setShowLoading(false), 2500);
    return () => clearTimeout(timer);
  }, [loadCode, replay]);

  if (available.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-rule p-6 text-muted">
        Pick a landing page, login page or dashboard to see your kit here.
      </div>
    );
  }

  const common = { dark: effectiveDark, themeCss };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div role="group" aria-label="Page" className="flex rounded-md border border-rule bg-surface p-0.5">
          {PAGES.map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              disabled={!slots[p]}
              aria-pressed={current === p}
              className={`rounded px-3 py-1 disabled:opacity-40 ${
                current === p ? 'bg-accent text-accent-ink' : 'hover:bg-rule/60'
              }`}
            >
              {PAGE_LABELS[p]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          <button
            onClick={() => setDark((v) => !v)}
            aria-pressed={effectiveDark}
            disabled={themeDark}
            className={`rounded-md border px-3 py-1.5 disabled:opacity-60 ${
              effectiveDark ? 'border-accent bg-accent text-accent-ink' : 'border-rule bg-surface hover:bg-rule/60'
            }`}
          >
            Dark
          </button>
          {slots.loading && (
            <button
              onClick={() => setReplay((n) => n + 1)}
              className="rounded-md border border-rule bg-surface px-3 py-1.5 hover:bg-rule/60"
            >
              Replay loading
            </button>
          )}
        </div>
      </div>

      <div
        className="relative mx-auto mt-3 w-full overflow-hidden rounded-md border border-rule bg-white"
        style={{ maxWidth: d.w }}
      >
        {navCode && (
          <PreviewFrame bare code={navCode} size={{ w: d.w, h: navH }} title="Navbar preview" {...common} />
        )}

        {pageId && !loaded(pageId) && (
          <div className="grid place-items-center p-10 text-sm text-muted" role="status">Loading preview…</div>
        )}
        {pageId && loaded(pageId) && !pageCode?.trim() && (
          <div className="grid place-items-center bg-rule/30 p-10 text-sm text-muted">
            This template has no code to preview.
          </div>
        )}
        {pageCode?.trim() && (
          <PreviewFrame bare code={pageCode} size={d} title={`${PAGE_LABELS[current]} preview`} {...common} />
        )}

        {showLoading && loadCode?.trim() && (
          <div className="absolute inset-0 z-10 bg-white">
            <PreviewFrame
              bare
              interactive={false}
              code={loadCode}
              size={{ w: d.w, h: (navCode ? navH : 0) + d.h }}
              title="Loading screen preview"
              {...common}
            />
          </div>
        )}
      </div>

      <p className="mt-2 text-sm text-muted">
        The navbar shows above the landing page and dashboard, not the login page. Only templates that use the{' '}
        <code>sb-</code> classes change with the theme.
      </p>
    </div>
  );
}
