import { supabase } from '../supabase.js';

// Behaves like a GIF: loops silently, with no controls and no clicks.
export default function PreviewVideo({ path, poster, title, className = '' }) {
  return (
    <video
      src={supabase.storage.from('previews').getPublicUrl(path).data.publicUrl}
      poster={poster || undefined}
      aria-label={title}
      autoPlay
      loop
      muted
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      tabIndex={-1}
      onContextMenu={(e) => e.preventDefault()}
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
