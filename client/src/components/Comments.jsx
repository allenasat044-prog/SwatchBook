import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Comments({ templateId }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data, error: err } = await supabase
      .from('comments')
      .select('id, body, created_at, author_id, author:profiles!author_id(name)')
      .eq('template_id', templateId)
      .order('created_at');
    if (err) setError('Could not load comments. Check that stage10_comments.sql has been run.');
    else setItems(data);
  };

  useEffect(() => {
    setItems([]);
    setError('');
    load();
  }, [templateId]);

  const add = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setError('');
    const { error: err } = await supabase.from('comments').insert({ template_id: templateId, body: body.trim() });
    if (err) setError('Could not post your comment. Try again.');
    else {
      setBody('');
      await load();
    }
    setBusy(false);
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    const { error: err } = await supabase.from('comments').delete().eq('id', id);
    if (err) setError('Could not delete that comment.');
    else await load();
  };

  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-bold">Comments ({items.length})</h2>
      <ul className="mt-3 space-y-3">
        {items.map((c) => (
          <li key={c.id} className="rounded-md border border-rule bg-surface p-3">
            <p className="text-sm text-muted">
              {c.author?.name ?? 'Member'} · {new Date(c.created_at).toLocaleDateString()}
              {(c.author_id === user.id || user.role === 'admin') && (
                <button onClick={() => remove(c.id)} className="ml-3 text-danger underline">Delete</button>
              )}
            </p>
            <p className="mt-1 whitespace-pre-wrap break-words">{c.body}</p>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-4 space-y-2">
        <label htmlFor="comment" className="sr-only">Add a comment</label>
        <textarea
          id="comment"
          rows={3}
          maxLength={1000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Did this prompt work? Share a tweak."
          className="w-full rounded-md border border-rule bg-surface px-3 py-2.5 placeholder:text-muted focus:border-accent"
        />
        <button disabled={busy || !body.trim()} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-ink disabled:opacity-60">
          {busy ? 'Posting…' : 'Post comment'}
        </button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
    </section>
  );
}
