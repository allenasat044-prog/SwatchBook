import { supabase } from '../supabase.js';
import { DEFAULT_TOKENS, HELPER_CSS, themeToCss } from './themes.js';

export const TAILWIND_SRC = 'https://cdn.tailwindcss.com/3.4.17';

export const DEVICES = {
  desktop: { label: 'Desktop', w: 1280, h: 800 },
  tablet: { label: 'Tablet', w: 768, h: 1024 },
  mobile: { label: 'Mobile', w: 390, h: 780 },
  card: { label: 'Card', w: 640, h: 420 }, // small sample frames, not in the device toggle
};

export const STARTER_SNIPPET = `<div class="min-h-screen bg-slate-50 p-8 font-sans text-slate-900 dark:bg-slate-900 dark:text-slate-100">
  <div class="mx-auto max-w-md rounded-2xl bg-white p-6 shadow dark:bg-slate-800">
    <h1 class="text-2xl font-bold">Hello from Swatchbook</h1>
    <p class="mt-2 text-slate-600 dark:text-slate-300">Replace this with your component. Tailwind classes work here.</p>
    <button class="mt-4 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500">Get started</button>
  </div>
</div>`;

// The preview runs inside <iframe sandbox="allow-scripts"> (no allow-same-origin), so it has an
// opaque origin: it cannot touch the app, its cookies or its storage. This CSP adds a second wall:
// no network calls, no forms, no nested frames. unsafe-eval is for the Tailwind CDN only; it is
// harmless inside this isolated frame.
const CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com",
  "style-src 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com data:",
  "img-src data: blob: https:",
  "media-src data: blob: https:",
  "connect-src 'none'",
  "form-action 'none'",
  "frame-src 'none'",
].join('; ');

function headHtml(themeCss) {
  // Always define the sb- tokens and helper classes; a chosen theme replaces the default values.
  const css = themeCss || themeToCss(DEFAULT_TOKENS);
  const theme = `<style id="sb-theme">${String(css).replace(/<\/(style)/gi, '<\\/$1')}\n${HELPER_CSS}</style>`;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<script src="${TAILWIND_SRC}"></script>
<script>tailwind.config = { darkMode: 'class' };</script>
<style>html{color-scheme:light}html.dark{color-scheme:dark}body{margin:0}</style>
${theme}
<script>
document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (a) e.preventDefault(); }, true);
document.addEventListener('submit', function (e) { e.preventDefault(); }, true);
</script>`;
}

// Accepts a snippet or a complete HTML page and returns a full document for srcDoc.
export function buildSrcDoc(code, { dark = false, themeCss = '' } = {}) {
  const head = headHtml(themeCss);
  const src = String(code ?? '');
  const isDocument = /<html[\s>]/i.test(src) || /<!doctype/i.test(src);

  if (!isDocument) {
    return `<!doctype html><html${dark ? ' class="dark"' : ''}><head>${head}</head><body>${src}</body></html>`;
  }

  let doc = src;
  if (/<head[^>]*>/i.test(doc)) {
    doc = doc.replace(/<head[^>]*>/i, (m) => `${m}\n${head}`);
  } else if (/<html[^>]*>/i.test(doc)) {
    doc = doc.replace(/<html[^>]*>/i, (m) => `${m}\n<head>${head}</head>`);
  } else {
    doc = `<!doctype html><html><head>${head}</head>${doc.replace(/<!doctype[^>]*>/i, '')}</html>`;
  }

  if (dark) {
    doc = doc.replace(/<html([^>]*)>/i, (m, attrs) =>
      /class\s*=\s*["']/i.test(attrs)
        ? `<html${attrs.replace(/class\s*=\s*(["'])/i, 'class=$1dark ')}>`
        : `<html${attrs} class="dark">`
    );
  }
  return doc;
}

// Cards fetch code only when hovered, so keep what was fetched.
const cache = new Map();

export async function getCode(id) {
  if (cache.has(id)) return cache.get(id);
  const { data } = await supabase.from('templates').select('code_html').eq('id', id).maybeSingle();
  const code = data?.code_html ?? '';
  cache.set(id, code);
  return code;
}

export function clearCodeCache(id) {
  cache.delete(id);
}
