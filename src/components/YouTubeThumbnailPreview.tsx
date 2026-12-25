import { useEffect, useState } from 'react';
import { Play, Video } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { isValidYouTubeVideoId } from '../utils/format';

interface YouTubeThumbnailPreviewProps {
  videoId: string | null;
  title?: string;
}

/**
 * Clean 16:9 YouTube thumbnail preview card.
 * Loads YouTube's hqdefault thumbnail for real video IDs and falls back gracefully
 * to a dignified institutional placeholder card for placeholder/unresolvable IDs.
 */
export function YouTubeThumbnailPreview({
  videoId,
  title,
}: YouTubeThumbnailPreviewProps) {
  const { language } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  const validId = isValidYouTubeVideoId(videoId) ? videoId : null;

  useEffect(() => {
    setImgFailed(false);
  }, [validId]);

  const showImage = Boolean(validId) && !imgFailed;

  return (
    <div className="overflow-hidden rounded-lg border border-saffron/35 bg-cream">
      <div className="relative aspect-video w-full bg-cream">
        {showImage ? (
          <>
            <img
              src={`https://img.youtube.com/vi/${encodeURIComponent(videoId!)}/hqdefault.jpg`}
              alt={title ?? `YouTube preview ${videoId}`}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded bg-maroon px-2 py-0.5 font-['Inter'] text-[11px] font-semibold text-surface"
            >
              <Play className="h-3 w-3 fill-current" />
              {videoId}
            </span>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-saffron/55 bg-surface text-maroon">
              <Video className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-2.5 text-xs font-semibold text-maroon">
              {videoId
                ? language === 'hi'
                  ? 'यूट्यूब वीडियो पूर्वावलोकन (16:9)'
                  : 'YouTube Video Preview (16:9)'
                : language === 'hi'
                  ? 'पूर्वावलोकन के लिए मान्य यूट्यूब URL दर्ज करें'
                  : 'Enter a valid YouTube URL to preview'}
            </p>
            {videoId && (
              <span className="mt-1.5 rounded border border-saffron/40 bg-surface px-2.5 py-0.5 font-['Inter'] text-[11px] font-semibold text-brown">
                ID: {videoId}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
