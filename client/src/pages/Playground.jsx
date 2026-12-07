import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { SLOTS } from '../lib/kits.js';

function KitCard({ kit, mine, canDelete, onDelete }) {
  const parts = Object.keys(kit.slots ?? {}).length;
  return (
    <article className="flex flex-col gap-2 rounded-md border border-rule bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-bold leading-snug">
          <Link to={`/playground/${kit.id}`} className="hover:underline">{kit.name}</Link>
        </h3>
        {kit.is_shared && (
          <span className="shrink-0 rounded-full border border-rule px-2 py-0.5 text-xs text-muted">Shared</span>
        )}
      </div>
      {kit.description && <p className="line-clamp-2 text-sm">{kit.description}</p>}
      <p className="text-sm text-muted">
        Theme: {kit.theme?.name ?? 'none'} · {parts} of {SLOTS.length} parts
      </p>
      {!mine && <p className="text-sm text-muted">By {kit.author?.name ?? 'a former member'}</p>}
      <div className="mt-auto flex items-center gap-4 pt-2 text-sm">
        <Link to={`/playground/${kit.id}`} className="font-medium text-accent underline">
          {mine ? 'Open' : 'View'}
        </Link>
        <Link to={`/playground/new?from=${kit.id}`} className="underline">Duplicate</Link>
        {canDelete && (
          <button onClick={() => onDelete(kit)} className="text-danger underline">Delete</button>
        )}
      </div>
    </article>
  );
}

export default function Playground() {
  const { user } = useAuth();
  const [kits, setKits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase
      .from('kits')
      .select('*, author:profiles(name), theme:themes(name)')
      .order('updated_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(`Could not load kits (${error.message}). Check that stage6_playground.sql has been run.`);
        else setKits(data);
        setLoading(false);
      });
  }, []);

  const remove = async (kit) => {
    if (!window.confirm(`Delete the kit "${kit.name}"? This cannot be undone.`)) return;
    setError('');
    const { error } = await supabase.from('kits').delete().eq('id', kit.id);
    if (error) {
      setError('Could not delete that kit.');
      return;
    }
    setKits((list) => list.filter((k) => k.id !== kit.id));
  };

  const mine = kits.filter((k) => k.author_id === user.id);
  const shared = kits.filter((k) => k.author_id !== user.id);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Playground</h1>
          <p className="mt-2 text-muted">
            Mix a theme, loading screen, landing page, login, dashboard and navbar into one kit.
          </p>
        </div>
        <Link to="/playground/new" className="rounded-md bg-accent px-4 py-2.5 font-medium text-accent-ink">
          New kit
        </Link>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      {loading && <p className="mt-8 text-muted" role="status">Loading kits…</p>}

      {!loading && !error && kits.length === 0 && (
        <section className="mt-8 max-w-lg rounded-md border border-dashed border-rule p-6">
          <h2 className="font-display text-xl font-bold">No kits yet</h2>
          <p className="mt-2 text-muted">
            A kit is one combination of templates plus a theme. Build one, preview it together and copy a single
            prompt for Claude.
          </p>
          <Link to="/playground/new" className="mt-4 inline-block font-medium text-accent underline">
            Build your first kit
          </Link>
        </section>
      )}

      {mine.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-bold">Your kits</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {mine.map((k) => (
              <KitCard key={k.id} kit={k} mine canDelete onDelete={remove} />
            ))}
          </div>
        </section>
      )}

      {shared.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold">Shared with the team</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shared.map((k) => (
              <KitCard key={k.id} kit={k} mine={false} canDelete={user.role === 'admin'} onDelete={remove} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
