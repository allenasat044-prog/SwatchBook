import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DEVICES } from '../lib/preview.js';
import PreviewFrame from './PreviewFrame.jsx';

export default function PreviewSection({ code, id, full = false }) {
  const [device, setDevice] = useState('desktop');
  const [dark, setDark] = useState(false);
  const [run, setRun] = useState(0); // bump to reload the frame

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">Live preview</h2>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <div role="group" aria-label="Device size" className="flex rounded-md border border-rule bg-surface p-0.5">
            {Object.entries(DEVICES).map(([key, d]) => (
              <button
                key={key}
                onClick={() => setDevice(key)}
                aria-pressed={device === key}
                className={`rounded px-3 py-1 ${device === key ? 'bg-accent text-accent-ink' : 'hover:bg-rule/60'}`}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setDark((v) => !v)}
            aria-pressed={dark}
            className={`rounded-md border px-3 py-1.5 ${
              dark ? 'border-accent bg-accent text-accent-ink' : 'border-rule bg-surface hover:bg-rule/60'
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
        <PreviewFrame key={run} code={code} device={device} dark={dark} />
      </div>
      <p className="mt-2 text-sm text-muted">
        Runs in an isolated sandbox. Needs an internet connection for Tailwind. Links and forms are switched off.
      </p>
    </section>
  );
}
