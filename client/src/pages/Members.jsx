import { useEffect, useState } from 'react';
import { supabase } from '../supabase.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Members() {
  const { user: me } = useAuth();
  const [members, setMembers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('profiles')
      .select('id, name, email, role, created_at')
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setMembers(data);
        setLoading(false);
      });
  }, []);

  const changeRole = async (id, role) => {
    setError('');
    const { data, error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', id)
      .select('id, name, email, role, created_at')
      .single();
    if (error) {
      setError('Could not change that role. Only admins can, and not for their own account.');
      return;
    }
    setMembers((list) => list.map((m) => (m.id === id ? data : m)));
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">Members</h1>
      <p className="mt-2 text-muted">Everyone with access to the library.</p>

      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      {loading && <p className="mt-6 text-muted">Loading members…</p>}

      {!loading && (
        <div className="mt-6 overflow-x-auto rounded-md border border-rule bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-rule text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-b border-rule last:border-0">
                  <td className="px-4 py-3 font-medium">{m.name}</td>
                  <td className="px-4 py-3 text-muted">{m.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={m.role}
                      disabled={m.id === me.id}
                      onChange={(e) => changeRole(m.id, e.target.value)}
                      aria-label={`Role for ${m.name}`}
                      className="rounded-md border border-rule bg-bg px-2 py-1 disabled:opacity-60"
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(m.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
