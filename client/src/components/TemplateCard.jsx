import { Link } from 'react-router-dom';
import { screenshotUrl } from '../lib/templates.js';
import PreviewVideo from './PreviewVideo.jsx';

export default function TemplateCard({ t, categoryPath, isFav, onToggleFav, onTag }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-rule bg-surface">
      <div className="relative">
        <Link to={`/templates/${t.id}`} aria-label={`Open ${t.title}`}>
          {t.preview_path ? (
            <PreviewVideo
              path={t.preview_path}
              poster={screenshotUrl(t.screenshot_path)}
              title={`Preview of ${t.title}`}
              className="aspect-video w-full border-b border-rule object-cover"
            />
          ) : t.screenshot_path ? (
            <img
              src={screenshotUrl(t.screenshot_path)}
              alt={`Screenshot of ${t.title}`}
              loading="lazy"
              className="aspect-video w-full border-b border-rule object-cover"
            />
          ) : (
            <div className="grid aspect-video w-full place-items-center border-b border-rule bg-rule/40 text-sm text-muted">
              No preview
            </div>
          )}
        </Link>

        <button
          onClick={() => onToggleFav(t.id)}
          aria-pressed={isFav}
          className="absolute right-2 top-2 rounded-md border border-rule bg-surface/90 px-2 py-1 text-xs"
        >
          {isFav ? '★ Saved' : '☆ Save'}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="font-display text-lg font-bold leading-snug">
          <Link to={`/templates/${t.id}`} className="hover:underline">{t.title}</Link>
        </h2>
        <p className="text-sm text-muted">
          {categoryPath} · by {t.author?.name ?? 'a former member'}
        </p>
        {t.description && <p className="line-clamp-2 text-sm">{t.description}</p>}

        {t.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {t.tags.slice(0, 4).map((tag) => (
              <li key={tag}>
                <button
                  onClick={() => onTag(tag)}
                  className="rounded-full border border-rule px-2 py-0.5 text-xs text-muted hover:bg-rule/60"
                >
                  {tag}
                </button>
              </li>
            ))}
          </ul>
        )}

        {t.copy_count > 0 && (
          <p className="mt-auto pt-2 text-xs text-muted">
            Copied {t.copy_count} {t.copy_count === 1 ? 'time' : 'times'}
          </p>
        )}
      </div>
    </article>
  );
}
