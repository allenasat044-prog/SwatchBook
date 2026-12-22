import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';

export default function BrokenLinks() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    supabase
      .from('link_checks')
      .select('url, detail, template:templates(id, title, reference_url)')
      .eq('state', 'broken')
      .then(({ data }) =>
        // Skip results for links that were edited after the last check.
        setRows((data ?? []).filter((r) => r.template?.reference_url === r.url))
      );
  }, []);

  if (rows.length === 0) return null;

  return (
    <section className="mt-8 rounded-md border border-rule p-6">
      <h2 className="font-display text-xl font-bold text-danger">Broken links ({rows.length})</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {rows.map((r) => (
          <li key={r.template.id}>
            <Link to={`/templates/${r.template.id}`} className="underline">{r.template.title}</Link>
            <span className="text-muted"> · {r.detail}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
