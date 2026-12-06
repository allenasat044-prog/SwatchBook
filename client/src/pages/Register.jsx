import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import Field from '../components/Field.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', inviteCode: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Signup is invite-only. You need your team’s code."
      footer={<>Already have an account? <Link to="/login" className="font-medium text-accent underline">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field id="name" label="Name" autoComplete="name" required value={form.name} onChange={set('name')} />
        <Field id="email" label="Email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        <Field id="password" label="Password" type="password" autoComplete="new-password" minLength={8} required hint="At least 8 characters." value={form.password} onChange={set('password')} />
        <Field id="inviteCode" label="Invite code" required hint="Ask your team admin. The first account created becomes the admin." value={form.inviteCode} onChange={set('inviteCode')} />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <button
          disabled={busy}
          className="w-full rounded-md bg-accent px-4 py-2.5 font-medium text-accent-ink disabled:opacity-60"
        >
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
