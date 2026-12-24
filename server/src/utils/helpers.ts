/**
 * Extracts a YouTube video ID from standard watch, short, embed, shorts, or live URLs.
 * Also accepts direct video / placeholder IDs without whitespace.
 */
export function parseYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      return id || null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = url.searchParams.get('v');
      if (vParam) return vParam;

      const segments = url.pathname.split('/').filter(Boolean);
      if (
        (segments[0] === 'embed' ||
          segments[0] === 'shorts' ||
          segments[0] === 'live') &&
        segments[1]
      ) {
        return segments[1];
      }
    }
  } catch {
    if (/^[a-zA-Z0-9_-]{6,40}$/.test(trimmed)) {
      return trimmed;
    }
  }

  return null;
}

export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function generateSubmissionReferenceCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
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
