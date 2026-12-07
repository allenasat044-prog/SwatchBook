import { supabase } from '../supabase.js';

// The eleven design tokens every theme defines.
export const TOKENS = [
  { key: '--sb-bg', label: 'Background', type: 'color' },
  { key: '--sb-surface', label: 'Surface', type: 'color' },
  { key: '--sb-text', label: 'Text', type: 'color' },
  { key: '--sb-muted', label: 'Muted text', type: 'color' },
  { key: '--sb-border', label: 'Border', type: 'color' },
  { key: '--sb-primary', label: 'Primary', type: 'color' },
  { key: '--sb-primary-text', label: 'Text on primary', type: 'color' },
  { key: '--sb-radius', label: 'Corner radius', type: 'length' },
  { key: '--sb-shadow', label: 'Shadow', type: 'shadow' },
  { key: '--sb-font-body', label: 'Body font', type: 'font' },
  { key: '--sb-font-heading', label: 'Heading font', type: 'font' },
];

export const DEFAULT_TOKENS = {
  '--sb-bg': '#f7f8fb',
  '--sb-surface': '#ffffff',
  '--sb-text': '#141b2d',
  '--sb-muted': '#5b657d',
  '--sb-border': '#d3d9e6',
  '--sb-primary': '#2f4bff',
  '--sb-primary-text': '#ffffff',
  '--sb-radius': '12px',
  '--sb-shadow': '0 1px 2px rgba(20,27,45,.06), 0 8px 24px rgba(20,27,45,.08)',
  '--sb-font-body': "'Inter', system-ui, sans-serif",
  '--sb-font-heading': "'Inter', system-ui, sans-serif",
};

// Ready-made classes templates can use. Plain CSS, so they work without Tailwind guesswork.
export const HELPER_CSS = `
.sb-bg{background-color:var(--sb-bg)}
.sb-surface{background-color:var(--sb-surface)}
.sb-text{color:var(--sb-text)}
.sb-muted{color:var(--sb-muted)}
.sb-border{border-color:var(--sb-border)}
.sb-primary{background-color:var(--sb-primary);color:var(--sb-primary-text)}
.sb-primary-text{color:var(--sb-primary)}
.sb-radius{border-radius:var(--sb-radius)}
.sb-shadow{box-shadow:var(--sb-shadow)}
.sb-font-body{font-family:var(--sb-font-body)}
.sb-font-heading{font-family:var(--sb-font-heading)}
`.trim();

export const HELPER_DOC = [
  ['sb-bg', 'Page background'],
  ['sb-surface', 'Card and panel background'],
  ['sb-text', 'Main text color'],
  ['sb-muted', 'Secondary text color'],
  ['sb-border', 'Border color (add Tailwind "border" for the width)'],
  ['sb-primary', 'Primary button: background plus its text color'],
  ['sb-primary-text', 'Primary color used as text, like a link'],
  ['sb-radius', 'Corner radius'],
  ['sb-shadow', 'Shadow'],
  ['sb-font-body', 'Body font'],
  ['sb-font-heading', 'Heading font'],
];

export const SAMPLE_SNIPPET = `<div class="sb-bg sb-text sb-font-body min-h-screen p-8">
  <div class="mx-auto max-w-lg">
    <p class="sb-muted text-sm uppercase tracking-widest">Theme preview</p>
    <h1 class="sb-font-heading mt-2 text-4xl font-bold">Build faster, look consistent</h1>
    <p class="sb-muted mt-3">The card, buttons and input below all read this theme's tokens.</p>
    <div class="sb-surface sb-border sb-radius sb-shadow mt-6 border p-5">
      <h2 class="sb-font-heading text-xl font-semibold">Project Orbit</h2>
      <p class="sb-muted mt-1 text-sm">Last updated today</p>
      <div class="mt-4 flex gap-3">
        <button class="sb-primary sb-radius px-4 py-2 font-medium">Primary</button>
        <button class="sb-border sb-radius border px-4 py-2 font-medium">Secondary</button>
      </div>
      <input class="sb-bg sb-text sb-border sb-radius mt-4 w-full border px-3 py-2" placeholder="Type something" />
    </div>
  </div>
</div>`;

// Token values are written into CSS, so only plain characters are accepted.
const SAFE = /^[A-Za-z0-9\s#%.,()'"/+-]+$/;

export function safeValue(v) {
  const s = String(v ?? '').trim();
  if (!s || s.length > 200 || !SAFE.test(s)) return '';
  if (/url\s*\(|expression|javascript/i.test(s)) return '';
  return s;
}

// Every token present and safe; anything missing or invalid falls back to the default.
export function mergeTokens(tokens) {
  const out = {};
  for (const { key } of TOKENS) out[key] = safeValue(tokens?.[key]) || DEFAULT_TOKENS[key];
  return out;
}

const GENERIC = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
  'ui-sans-serif', 'ui-serif', 'ui-monospace', 'inherit', 'initial',
]);

function googleFamilies(t) {
  const out = new Set();
  for (const key of ['--sb-font-body', '--sb-font-heading']) {
    const first = (t[key] || '').split(',')[0].replace(/['"]/g, '').trim();
    if (first && !GENERIC.has(first.toLowerCase()) && /^[A-Za-z0-9 ]+$/.test(first)) out.add(first);
  }
  return [...out];
}

export function themeToCss(tokens, { applyBody = false } = {}) {
  const t = mergeTokens(tokens);
  const fams = googleFamilies(t);
  const imp = fams.length
    ? `@import url('https://fonts.googleapis.com/css2?${fams
        .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400;700`)
        .join('&')}&display=swap');\n`
    : '';
  const vars = TOKENS.map(({ key }) => `${key}:${t[key]};`).join('');
  const body = applyBody
    ? 'body{background:var(--sb-bg);color:var(--sb-text);font-family:var(--sb-font-body)}h1,h2,h3,h4,h5,h6{font-family:var(--sb-font-heading)}'
    : '';
  return `${imp}:root{${vars}}${body}`;
}

export async function fetchThemes() {
  const { data, error } = await supabase
    .from('themes')
    .select('*')
    .order('is_preset', { ascending: false })
    .order('name');
  if (error) throw error;
  return data ?? [];
}
