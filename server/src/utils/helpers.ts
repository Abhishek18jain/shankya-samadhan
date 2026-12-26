import { randomInt } from 'node:crypto';

const YOUTUBE_VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function isValidYouTubeVideoId(
  value: string | null | undefined
): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toUpperCase().startsWith('PLACEHOLDER')) {
    return false;
  }
  return YOUTUBE_VIDEO_ID_REGEX.test(trimmed);
}

/**
 * Extracts a valid 11-character YouTube video ID from standard watch, youtu.be,
 * embed, shorts, live, or /v/ URLs (with or without protocol), or a direct video ID.
 */
export function parseYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (isValidYouTubeVideoId(trimmed)) {
    return trimmed;
  }

  const candidateUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^(?:www\.|m\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(
          trimmed
        )
      ? `https://${trimmed}`
      : trimmed;

  try {
    const url = new URL(candidateUrl);
    const host = url.hostname.replace(/^(?:www\.|m\.)/, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return isValidYouTubeVideoId(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (isValidYouTubeVideoId(vParam)) return vParam;

      const segments = url.pathname.split('/').filter(Boolean);
      if (
        (segments[0] === 'embed' ||
          segments[0] === 'shorts' ||
          segments[0] === 'live' ||
          segments[0] === 'v') &&
        isValidYouTubeVideoId(segments[1])
      ) {
        return segments[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function generateSubmissionReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = randomInt(100000, 1000000);
  return `JS-${year}-${suffix}`;
}

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `category-${Date.now().toString().slice(-5)}`;
}
