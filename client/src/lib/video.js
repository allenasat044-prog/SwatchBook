const TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

// Returns an error message, or '' when the recording is usable.
export function checkVideo(file) {
  if (!TYPES.includes(file.type)) return Promise.resolve('Use an MP4, MOV or WebM video.');
  if (file.size > 20 * 1024 * 1024) return Promise.resolve('That video is over 20 MB.');
  return new Promise((resolve) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    const done = (message) => {
      URL.revokeObjectURL(url);
      resolve(message);
    };
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const s = video.duration;
      // A little slack, because hand-stopped recordings are never exact.
      done(s >= 4.9 && s <= 6.5 ? '' : `The video must be 5 to 6 seconds long (this one is ${s.toFixed(1)} s).`);
    };
    video.onerror = () => done('This browser cannot play that video. Convert it to MP4 (H.264).');
    video.src = url;
  });
}
