import type { Language } from '../types';

/**
 * Formats seconds into MM:SS (or H:MM:SS if >= 1 hour).
 */
export function formatTimestamp(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

/**
 * Parses MM:SS or H:MM:SS string into total seconds.
 * Returns null if the string is not in valid MM:SS / H:MM:SS format.
 */
export function parseTimestampToSeconds(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const mmssMatch = /^(\d{1,3}):([0-5]\d)$/.exec(trimmed);
  if (mmssMatch) {
    const minutes = Number(mmssMatch[1]);
    const seconds = Number(mmssMatch[2]);
    return minutes * 60 + seconds;
  }

  const hhmmssMatch = /^(\d{1,2}):([0-5]\d):([0-5]\d)$/.exec(trimmed);
  if (hhmmssMatch) {
    const hours = Number(hhmmssMatch[1]);
    const minutes = Number(hhmmssMatch[2]);
    const seconds = Number(hhmmssMatch[3]);
    return hours * 3600 + minutes * 60 + seconds;
  }

  return null;
}

/**
 * Parses a YouTube video ID from standard watch, short, embed, or shorts URLs,
 * or accepts a direct placeholder/video ID.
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

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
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
    // Not a full URL—allow direct video ID or placeholder ID without spaces
    if (/^[a-zA-Z0-9_-]{6,40}$/.test(trimmed)) {
      return trimmed;
    }
  }

  return null;
}

/**
 * Formats an ISO date string cleanly in Hindi or English.
 */
export function formatDate(isoDate: string, language: Language): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Generates a formatted reference ID for submitted questions (e.g. JS-2026-1042).
 */
export function generateReferenceId(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `JS-2026-${suffix}`;
}
