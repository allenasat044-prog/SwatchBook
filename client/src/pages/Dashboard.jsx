import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import BrokenLinks from '../components/BrokenLinks.jsx';

const items = [
  { label: 'Log in, log out and stay signed in', done: true },
  { label: 'Invite-only signup with admin and member roles', done: true },
  { label: 'Add templates with prompt, link, screenshot and code', done: true },
  { label: 'Browse by category, search, save favorites and copy prompts', done: true },
  { label: 'Looping video previews', done: true },
  { label: 'Themes: design tokens with a live theme picker', done: true },
  { label: 'The playground: mix a theme and templates into one kit with a master prompt', done: true },
  { label: 'Link checker bot for reference links', done: true },
  { label: 'Comments and Most discussed sorting', done: true },
  { label: 'Polish, speed and going online', done: false },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        Hi, {user.name.split(' ')[0]}
      </h1>
      <p className="mt-2 text-muted">Save a design prompt, or see what your team has added.</p>

      <div className="mt-6 flex gap-3">
        <Link to="/templates/new" className="rounded-md bg-accent px-4 py-2.5 font-medium text-accent-ink">
          Add template
        </Link>
        <Link to="/templates" className="rounded-md border border-rule px-4 py-2.5 hover:bg-rule/60">
          View templates
        </Link>
      </div>

      <BrokenLinks />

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
