import Brand from './Brand.jsx';

// A small wall of wireframe thumbnails: a preview of what the library will hold.
const tiles = [
  <div key="hero" className="flex h-full flex-col justify-center gap-2">
    <div className="h-2.5 w-3/4 rounded-full bg-ink/80" />
    <div className="h-1.5 w-11/12 rounded-full bg-rule" />
    <div className="h-1.5 w-1/2 rounded-full bg-rule" />
    <div className="mt-1 h-4 w-12 rounded bg-accent" />
  </div>,
  <div key="dash" className="grid h-full grid-cols-3 gap-1.5">
    <div className="rounded-sm bg-rule" />
    <div className="col-span-2 flex flex-col gap-1.5">
      <div className="h-1/3 rounded-sm bg-accent/70" />
      <div className="flex-1 rounded-sm bg-rule" />
    </div>
  </div>,
  <div key="login" className="mx-auto flex h-full w-3/5 flex-col justify-center gap-1.5">
    <div className="h-3 rounded-sm border border-rule" />
    <div className="h-3 rounded-sm border border-rule" />
    <div className="h-3.5 rounded-sm bg-accent" />
  </div>,
  <div key="nav" className="flex h-full flex-col gap-2">
    <div className="flex items-center justify-between">
      <div className="h-2 w-6 rounded-full bg-ink/80" />
      <div className="flex gap-1">
        <div className="h-1.5 w-4 rounded-full bg-rule" />
        <div className="h-1.5 w-4 rounded-full bg-rule" />
        <div className="h-1.5 w-4 rounded-full bg-rule" />
      </div>
    </div>
    <div className="flex-1 rounded-sm bg-rule" />
  </div>,
  <div key="cards" className="grid h-full grid-cols-2 gap-1.5">
    <div className="rounded-lg bg-rule" />
    <div className="rounded-lg bg-accent/60" />
    <div className="rounded-lg bg-accent/30" />
    <div className="rounded-lg bg-rule" />
  </div>,
  <div key="chart" className="flex h-full items-end gap-1.5">
    {[40, 65, 50, 85, 60, 95].map((h, i) => (
      <div key={i} className="flex-1 rounded-t-sm bg-accent/70" style={{ height: `${h}%` }} />
    ))}
  </div>,
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen md:grid-cols-[1.1fr_1fr]">
      <aside className="hidden flex-col justify-between border-r border-rule p-10 md:flex">
        <Brand />
        <div>
          <div className="grid grid-cols-3 gap-3">
            {tiles.map((tile, i) => (
              <div key={i} className="h-28 rounded-md border border-rule bg-surface p-3">
                {tile}
              </div>
            ))}
          </div>
          <h2 className="mt-10 max-w-md font-display text-4xl font-bold leading-tight tracking-tight">
            Stop recreating the same UI.
          </h2>
          <p className="mt-3 max-w-sm text-muted">
            Your team’s saved prompts, references and live previews, in one private place.
          </p>
        </div>
        <div />
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <Brand className="mb-8 md:hidden" />
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-sm text-muted">{footer}</p>
        </div>
      </main>
    </div>
  );
}
