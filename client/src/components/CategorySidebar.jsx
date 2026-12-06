const isDesktop = () =>
  typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

export default function CategorySidebar({ tree, counts, active, onSelect, total }) {
  const countOf = (p) =>
    (counts[p.id] || 0) + p.children.reduce((sum, c) => sum + (counts[c.id] || 0), 0);

  const btn = (key, label, count, depth = 0) => (
    <button
      key={key || 'all'}
      onClick={() => onSelect(key)}
      aria-current={active === key ? 'true' : undefined}
      className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-sm ${
        depth ? 'pl-7' : ''
      } ${active === key ? 'bg-accent font-medium text-accent-ink' : 'hover:bg-rule/60'}`}
    >
      <span>{label}</span>
      <span className={active === key ? '' : 'text-muted'}>{count}</span>
    </button>
  );

  return (
    <details open={isDesktop()} className="rounded-md border border-rule bg-surface lg:border-0 lg:bg-transparent">
      <summary className="cursor-pointer px-4 py-3 font-medium lg:hidden">Categories</summary>
      <nav aria-label="Categories" className="space-y-0.5 p-2 lg:p-0">
        {btn('', 'All templates', total)}
        {tree.map((p) => {
          const open = active === p.slug || p.children.some((c) => c.slug === active);
          return (
            <div key={p.id}>
              {btn(p.slug, p.name, countOf(p))}
              {open && p.children.map((c) => btn(c.slug, c.name, counts[c.id] || 0, 1))}
            </div>
          );
        })}
      </nav>
    </details>
  );
}
