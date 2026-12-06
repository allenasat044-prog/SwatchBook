import { useAuth } from '../context/AuthContext.jsx';

const items = [
  { label: 'Log in, log out and stay signed in', done: true },
  { label: 'Invite-only signup with admin and member roles', done: true },
  { label: 'Upload templates with prompt, link, screenshot and code', done: false },
  { label: 'Browse by category and search', done: false },
  { label: 'Live previews and the template playground', done: false },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Hi, {user.name.split(' ')[0]}
      </h1>
      <p className="mt-2 text-muted">Your library has no templates yet.</p>

      <section className="mt-8 rounded-md border border-dashed border-rule p-6">
        <h2 className="font-display text-xl font-bold">What’s ready</h2>
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.label} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs ${
                  item.done ? 'bg-accent text-accent-ink' : 'border border-rule'
                }`}
              >
                {item.done ? '✓' : ''}
              </span>
              <span className={item.done ? '' : 'text-muted'}>
                {item.label}
                <span className="sr-only">{item.done ? ' (ready)' : ' (coming)'}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
