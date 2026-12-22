// Swatchbook link checker bot. Needs Node 20+, no packages.
const BASE = process.env.SUPABASE_URL?.replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!BASE || !KEY) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');

const headers = { apikey: KEY, 'Content-Type': 'application/json' };
if (KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${KEY}`; // legacy JWT key

async function db(path, options = {}) {
  const res = await fetch(`${BASE}/rest/v1/${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return options.method ? null : res.json();
}

async function check(url, attempt = 1) {
  let result;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(15000),
      headers: { 'User-Agent': 'Mozilla/5.0 (SwatchbookLinkBot)', Accept: 'text/html,*/*' },
    });
    await res.body?.cancel();
    const s = res.status;
    // 401/403/429 usually mean the site refuses bots, not that the page is gone.
    const state = res.ok ? 'ok' : [401, 403, 429].includes(s) ? 'unsure' : 'broken';
    result = { state, status: s, detail: `HTTP ${s}` };
  } catch (err) {
    const timedOut = err.name === 'TimeoutError';
    result = {
      state: timedOut ? 'unsure' : 'broken',
      status: null,
      detail: timedOut ? 'Timed out' : err.cause?.code || err.message,
    };
  }
  if (result.state !== 'ok' && attempt < 2) {
    await new Promise((r) => setTimeout(r, 3000));
    return check(url, attempt + 1);
  }
  return result;
}

const templates = [];
for (let from = 0; ; from += 1000) {
  const page = await db(
    `templates?select=id,reference_url&reference_url=not.is.null&order=id&limit=1000&offset=${from}`
  );
  templates.push(...page);
  if (page.length < 1000) break;
}

const count = { ok: 0, broken: 0, unsure: 0 };
for (let i = 0; i < templates.length; i += 5) {
  const rows = await Promise.all(
    templates.slice(i, i + 5).map(async (t) => ({
      template_id: t.id,
      url: t.reference_url,
      ...(await check(t.reference_url)),
      checked_at: new Date().toISOString(),
    }))
  );
  await db('link_checks?on_conflict=template_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify(rows),
  });
  for (const r of rows) {
    count[r.state] += 1;
    // IDs only, so private links never show up in the Actions log.
    if (r.state !== 'ok') console.log(`${r.state}: template ${r.template_id} (${r.detail})`);
  }
}

console.log(`Checked ${templates.length}: ${count.ok} ok, ${count.broken} broken, ${count.unsure} unsure`);
if (count.broken) process.exitCode = 1; // red run, so GitHub notifies you
