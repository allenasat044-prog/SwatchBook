// Working title. Rename it here and in index.html.
export const APP_NAME = 'Swatchbook';

export default function Brand({ className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <rect x="1" y="1" width="9" height="9" rx="1.5" fill="var(--accent)" />
        <rect x="12" y="1" width="9" height="9" rx="4.5" fill="var(--accent)" opacity=".55" />
        <rect x="1" y="12" width="9" height="9" rx="4.5" fill="var(--accent)" opacity=".55" />
        <rect x="12" y="12" width="9" height="9" rx="1.5" fill="var(--accent)" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight">{APP_NAME}</span>
    </div>
  );
}
