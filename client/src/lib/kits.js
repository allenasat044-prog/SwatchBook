import { TOKENS, mergeTokens } from './themes.js';

// Playground slots. `slug` is the category whose templates are suggested for the slot.
export const SLOTS = [
  { key: 'loading', label: 'Loading screen', slug: 'loading-skeletons' },
  { key: 'landing', label: 'Landing page', slug: 'landing-pages' },
  { key: 'login', label: 'Login page', slug: 'auth' },
  { key: 'dashboard', label: 'Dashboard', slug: 'dashboards' },
  { key: 'navbar', label: 'Navbar', slug: 'navigation-sidebars' },
];
export const SLOT_KEYS = SLOTS.map((s) => s.key);

// Pages you can click between in the kit preview, and where the navbar shows.
export const PAGES = ['landing', 'login', 'dashboard'];
export const NAVBAR_ON = { landing: true, login: false, dashboard: true };

// parts: [{ slotKey, slotLabel, title, url, prompt }] in slot order.
export function buildMasterPrompt({ name, description, theme, parts }) {
  const has = (key) => parts.some((p) => p.slotKey === key);
  const L = [];

  L.push('You are building the UI for a web app. Combine the parts below into one cohesive design.', '');
  L.push(`PROJECT KIT: ${name || 'Untitled kit'}`);
  if (description) L.push(description);
  L.push('');

  if (theme) {
    const t = mergeTokens(theme.tokens);
    L.push(
      `DESIGN THEME: ${theme.name} (${theme.mode} mode)`,
      'Define these design tokens as CSS variables on :root and style every part from them.',
      'Do not hard-code colors, fonts, corner radii or shadows:'
    );
    TOKENS.forEach(({ key, label }) => L.push(`${key}: ${t[key]};  /* ${label} */`));
    L.push('Load the fonts named in --sb-font-body and --sb-font-heading (for example from Google Fonts).');
  } else {
    L.push('DESIGN THEME: none chosen. Pick one consistent palette, type scale and corner radius and use it for every part.');
  }

  L.push('', 'PARTS');
  parts.forEach((p, i) => {
    L.push('', `${i + 1}. ${p.slotLabel}: ${p.title}`);
    if (p.url) L.push(`Reference: ${p.url}`);
    L.push('Prompt for this part:', String(p.prompt ?? '').trim());
  });

  L.push('', 'HOW THE PARTS FIT TOGETHER');
  if (has('navbar')) L.push('- The navbar sits at the top of the landing page and the dashboard.');
  if (has('loading')) L.push('- The loading screen shows briefly when the app first opens.');
  if (has('login') && has('dashboard')) L.push('- After logging in, the user lands on the dashboard.');
  L.push(
    '- Share one set of tokens, spacing and component styles across every part.',
    '- Where two parts conflict, the theme tokens win and each part keeps a recognizable layout.',
    '',
    'Use the stack the references use; if none is given, use React with Tailwind CSS.',
    'Deliver working code, one file per part where sensible, plus a short note on anything you changed.'
  );
  return L.join('\n');
}
