import { Film } from 'lucide-react';
import { getYouTubeEmbedUrl } from '../lib/utils';

export default function TrailerPlayer({ url, title, autoplay = false }) {
  const embedUrl = getYouTubeEmbedUrl(url, { autoplay });

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/10 shadow-2xl">
      {embedUrl ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={embedUrl}
          title={`${title} trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : url ? (
        <video className="absolute inset-0 h-full w-full" src={url} controls controlsList="nodownload" autoPlay={autoplay}>
          Your browser does not support HTML5 video.
        </video>
      ) : (
        <div className="absolute inset-0 grid place-items-center text-center text-gray-400">
          <div>
            <Film className="mx-auto mb-3 h-10 w-10" />
            <p>Trailer not available yet.</p>
          </div>
        </div>
      )}
    </div>
  );
}
