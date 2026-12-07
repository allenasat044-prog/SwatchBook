import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Brand from './Brand.jsx';

const linkBase = 'flex items-center justify-between rounded-md px-3 py-2 text-sm whitespace-nowrap';

function Soon({ children }) {
  return (
    <span className={`${linkBase} cursor-default text-muted/70`} aria-disabled="true">
      {children}
      <span className="ml-3 rounded-full border border-rule px-2 text-xs">Soon</span>
    </span>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const navClass = ({ isActive }) =>
    `${linkBase} ${isActive ? 'bg-accent text-accent-ink font-medium' : 'hover:bg-rule/60'}`;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="flex flex-col gap-4 border-b border-rule p-4 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0 md:p-5">
        <Brand />

        <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col">
          <NavLink to="/" end className={navClass}>Dashboard</NavLink>
          <NavLink to="/templates" end className={navClass}>Templates</NavLink>
          <NavLink to="/templates/new" className={navClass}>Add template</NavLink>
          <NavLink to="/themes" className={navClass}>Themes</NavLink>
          <NavLink to="/playground" className={navClass}>Playground</NavLink>
          {user.role === 'admin' && (
            <NavLink to="/members" className={navClass}>Members</NavLink>
          )}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 md:mt-auto md:flex-col md:items-start">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted">{user.role === 'admin' ? 'Admin' : 'Member'}</p>
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={toggleTheme}
              className="whitespace-nowrap rounded-md border border-rule px-2.5 py-1.5 text-sm hover:bg-rule/60"
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? 'Light' : 'Dark'}
            </button>
            <button
              onClick={logout}
              className="whitespace-nowrap rounded-md border border-rule px-2.5 py-1.5 text-sm hover:bg-rule/60"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      <main className="p-6 md:p-10">
        <Outlet />
      </main>
    </div>
  );
}
