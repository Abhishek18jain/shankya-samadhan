import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Loader2,
  RotateCcw,
  VideoOff,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  formatTimestamp,
  isValidYouTubeVideoId,
  parseYouTubeVideoId,
} from '../utils/format';

interface YouTubePlayerProps {
  videoId?: string | null;
  youtubeUrl?: string | null;
  title: string;
  startTime: number;
  endTime: number;
  autoplay?: boolean;
  playbackKey?: number;
}

type PlayerErrorKind =
  | 'invalid_id'
  | 'embed_blocked'
  | 'video_unavailable'
  | 'load_failed';

const LOAD_TIMEOUT_MS = 12_000;

/**
 * Responsive 16:9 YouTube timestamp player with:
 * - Strict 11-char YouTube video ID validation (supports watch, youtu.be, shorts, live, embed URLs)
 * - Proper `referrerPolicy="strict-origin-when-cross-origin"` and `allow` directives
 * - Visible loading state while iframe initializes
 * - Real YouTube embed-restriction & playback error detection (oEmbed + IFrame postMessage + timeout)
 * - Direct YouTube watch fallback link preserving the exact start timestamp
 */
export function YouTubePlayer({
  videoId,
  youtubeUrl,
  title,
  startTime,
  endTime,
  autoplay = false,
  playbackKey = 0,
}: YouTubePlayerProps) {
  const { language } = useLanguage();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [retryCount, setRetryCount] = useState(0);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  const [errorKind, setErrorKind] = useState<PlayerErrorKind | null>(null);

  const resolvedVideoId = useMemo(() => {
    if (isValidYouTubeVideoId(videoId)) return videoId.trim();
    if (youtubeUrl) {
      const parsed = parseYouTubeVideoId(youtubeUrl);
      if (isValidYouTubeVideoId(parsed)) return parsed;
    }
    return null;
  }, [videoId, youtubeUrl]);

  const safeStart = Math.max(0, Math.floor(startTime));
  const safeEnd = Math.max(0, Math.floor(endTime));

  const embedUrl = useMemo(() => {
    if (!resolvedVideoId) return null;
    const params = new URLSearchParams({
      start: String(safeStart),
      rel: '0',
      modestbranding: '1',
      playsinline: '1',
      enablejsapi: '1',
    });
    if (safeEnd > safeStart) {
      params.set('end', String(safeEnd));
    }
    if (autoplay) {
      params.set('autoplay', '1');
    }
    if (
      typeof window !== 'undefined' &&
      /^https?:\/\//.test(window.location.origin)
    ) {
      params.set('origin', window.location.origin);
    }
    return `https://www.youtube.com/embed/${encodeURIComponent(
      resolvedVideoId
    )}?${params.toString()}`;
  }, [resolvedVideoId, safeStart, safeEnd, autoplay]);

  const directYouTubeUrl = useMemo(() => {
    if (!resolvedVideoId) return null;
    return `https://www.youtube.com/watch?v=${encodeURIComponent(
      resolvedVideoId
    )}&t=${safeStart}s`;
  }, [resolvedVideoId, safeStart]);

  // Reset loading & error state whenever the video, playback trigger, or retry changes
  useEffect(() => {
    if (!resolvedVideoId) {
      setIsIframeLoaded(false);
      setErrorKind('invalid_id');
      return;
    }
    setIsIframeLoaded(false);
    setErrorKind(null);
  }, [resolvedVideoId, playbackKey, retryCount, embedUrl]);

  // Proactively check YouTube oEmbed to detect embedding-disabled (401/403) or deleted/private (404) videos
  useEffect(() => {
    if (!resolvedVideoId) return;
    const controller = new AbortController();

    fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${resolvedVideoId}`
      )}&format=json`,
      { signal: controller.signal }
    )
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res.status === 401 || res.status === 403) {
          setErrorKind('embed_blocked');
        } else if (res.status === 404) {
          setErrorKind('video_unavailable');
        }
      })
      .catch(() => {
        // Ignore network/CORS errors on oEmbed; rely on iframe onLoad & postMessage
      });

    return () => controller.abort();
  }, [resolvedVideoId, retryCount]);

  // Listen for YouTube IFrame API postMessage error events (codes 100, 101, 150, 153, 2, 5)
  useEffect(() => {
    if (!resolvedVideoId) return;

    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube.com' &&
        event.origin !== 'https://www.youtube-nocookie.com'
      ) {
        return;
      }
      if (
        iframeRef.current?.contentWindow &&
        event.source !== iframeRef.current.contentWindow
      ) {
        return;
      }

      let data: unknown = event.data;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== 'object') return;

      const payload = data as {
        event?: string;
        info?: number | { playerState?: number };
      };

      if (payload.event === 'onError' && typeof payload.info === 'number') {
        if (
          payload.info === 101 ||
          payload.info === 150 ||
          payload.info === 153
        ) {
          setErrorKind('embed_blocked');
        } else if (payload.info === 100) {
          setErrorKind('video_unavailable');
        } else {
          setErrorKind('load_failed');
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [resolvedVideoId]);

  // Fallback timeout if iframe never completes loading (e.g., blocked by network/firewall)
  useEffect(() => {
    if (!resolvedVideoId || isIframeLoaded || errorKind) return;
    const timer = window.setTimeout(() => {
      setErrorKind('load_failed');
    }, LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [resolvedVideoId, isIframeLoaded, errorKind, playbackKey, retryCount]);

  const handleIframeLoad = () => {
    setIsIframeLoaded(true);
    // Subscribe to YouTube IFrame API events so onError notifications are delivered
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening' }),
        'https://www.youtube.com'
      );
    } catch {
      // Safe no-op if cross-origin posting is unavailable
    }
  };

  const handleRetry = () => {
    setErrorKind(null);
    setIsIframeLoaded(false);
    setRetryCount((prev) => prev + 1);
  };

  const startFormatted = formatTimestamp(safeStart);

  const errorCopy = useMemo(() => {
    if (errorKind === 'invalid_id') {
      return {
        heading:
          language === 'hi'
            ? 'सत्र वीडियो लिंक उपलब्ध नहीं है'
            : 'Session Video Link Unavailable',
        detail:
          language === 'hi'
            ? 'इस प्रश्नोत्तर से जुड़ा मान्य यूट्यूब वीडियो अभी उपलब्ध नहीं है। आप नीचे दिया गया प्रमाणित लिखित उत्तर पढ़ सकते हैं।'
            : 'A valid YouTube recording link is not currently available for this answer. You may read the verified written answer below.',
      };
    }
    if (errorKind === 'embed_blocked') {
      return {
        heading:
          language === 'hi'
            ? 'इस वीडियो का एम्बेड यूट्यूब पर प्रतिबंधित है'
            : 'Embedding Is Restricted on YouTube',
        detail:
          language === 'hi'
            ? 'चैनल सेटिंग्स के कारण यह वीडियो यहाँ सीधे नहीं चल पा रहा है। नीचे दिए गए बटन से इसे सीधे यूट्यूब पर सटीक समय से देखें।'
            : 'This video cannot be played inside an embedded player due to YouTube channel restrictions. Open it directly on YouTube at the exact timestamp below.',
      };
    }
    if (errorKind === 'video_unavailable') {
      return {
        heading:
          language === 'hi'
            ? 'यूट्यूब वीडियो उपलब्ध नहीं है'
            : 'YouTube Video Unavailable',
        detail:
          language === 'hi'
            ? 'यह यूट्यूब वीडियो निजी है या हटा दिया गया है। प्रमाणित लिखित उत्तर नीचे उपलब्ध है।'
            : 'This YouTube video appears to be private, removed, or unavailable. The verified written answer remains available below.',
      };
    }
    return {
      heading:
        language === 'hi'
          ? 'वीडियो प्लेयर लोड नहीं हो सका'
          : 'Unable to Load Video Player',
      detail:
        language === 'hi'
          ? 'नेटवर्क या ब्राउज़र प्रतिबंध के कारण यूट्यूब प्लेयर लोड नहीं हो सका। कृपया पुनः प्रयास करें या सीधे यूट्यूब पर देखें।'
          : 'The YouTube player could not load due to a network or browser restriction. Please retry or watch directly on YouTube.',
    };
  }, [errorKind, language]);

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-cream">
      {errorKind ? (
        <div
          role="alert"
          className="flex h-full w-full flex-col items-center justify-center px-6 py-8 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-maroon/30 bg-surface text-maroon">
            {errorKind === 'invalid_id' ? (
              <VideoOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <h2 className="mt-3.5 text-sm font-bold text-maroon sm:text-base">
            {errorCopy.heading}
          </h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-brown/80 sm:text-sm">
            {errorCopy.detail}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            {directYouTubeUrl && (
              <a
                href={directYouTubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-maroon bg-maroon px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-maroon/90 sm:text-sm"
              >
                <span>
                  {language === 'hi'
                    ? `यूट्यूब पर देखें (${startFormatted})`
                    : `Watch on YouTube (${startFormatted})`}
                </span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            {resolvedVideoId && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 rounded border border-brown/30 bg-surface px-4 py-2 text-xs font-semibold text-brown transition-colors hover:border-maroon hover:text-maroon sm:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'hi' ? 'पुनः प्रयास करें' : 'Retry Player'}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Loading indicator overlay until YouTube iframe fires onLoad */}
          {!isIframeLoaded && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-cream text-brown"
            >
              <Loader2
                className="h-6 w-6 animate-spin text-maroon"
                aria-hidden="true"
              />
              <p className="text-xs font-medium text-brown/80 sm:text-sm">
                {language === 'hi'
                  ? 'यूट्यूब वीडियो प्लेयर लोड हो रहा है...'
                  : 'Loading YouTube video player...'}
              </p>
            </div>
          )}

          {embedUrl && (
            <iframe
              ref={iframeRef}
              key={`${resolvedVideoId}-${playbackKey}-${retryCount}`}
              src={embedUrl}
              title={title}
              onLoad={handleIframeLoad}
              onError={() => setErrorKind('load_failed')}
              className="block h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
        </>
      )}
    </div>
  );
}
