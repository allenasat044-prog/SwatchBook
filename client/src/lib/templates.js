import { supabase } from '../supabase.js';

export const LIMITS = {
  title: [3, 120],
  description: 2000,
  prompt: 20000,
  code: 200000,
  tags: 10,
  tagLength: 30,
  imageBytes: 5 * 1024 * 1024,
};

export const ALLOWED_IMAGES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export function screenshotUrl(path) {
  if (!path) return '';
  return supabase.storage.from('screenshots').getPublicUrl(path).data.publicUrl;
}

export function parseTags(input) {
  const tags = [
    ...new Set(
      input
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
  if (tags.length > LIMITS.tags) {
    return { tags, error: `Use at most ${LIMITS.tags} tags.` };
  }
  if (tags.some((t) => t.length > LIMITS.tagLength)) {
    return { tags, error: `Each tag can be up to ${LIMITS.tagLength} characters.` };
  }
  return { tags, error: '' };
}

export function isHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}
