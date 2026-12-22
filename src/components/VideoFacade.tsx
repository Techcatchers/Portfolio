import Image from 'next/image';
import type { Video } from '@/content';
import { webpSrcSet } from '@/lib/images';
import { asset } from '@/lib/paths';

export function watchUrl(youtubeId: string): string {
  return `https://youtu.be/${youtubeId}`;
}

/**
 * A video that plays on the page, as on the Vaultie Trades invite page: our poster and a
 * lime play button, and nothing from YouTube until someone presses play. Then
 * `src/client/videos.ts` plays it here. Without JavaScript the poster is a plain link to
 * the video. The Vaultie Trades trailer keeps the invite page's own frame (`vaultie`);
 * every other video sits in the site's.
 */
export function VideoFacade({
  video,
  sizes,
  vaultie = false,
}: {
  video: Video;
  /** How wide the poster shows, for picking a WebP copy (the `sizes` attribute). */
  sizes: string;
  vaultie?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div data-film className={vaultie ? 'film film-vaultie' : 'film'}>
        <a
          href={watchUrl(video.youtubeId)}
          data-video={video.youtubeId}
          aria-label={`Play ${video.title}`}
          className="play"
        >
          <picture className="contents">
            <source type="image/webp" srcSet={webpSrcSet(video.poster)} sizes={sizes} />
            <Image
              src={asset(video.poster)}
              alt=""
              width={1280}
              height={720}
              sizes={sizes}
              loading="lazy"
              unoptimized
            />
          </picture>
          <i aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M4.5 2.8v10.4a.7.7 0 0 0 1.07.6l8.2-5.2a.7.7 0 0 0 0-1.2l-8.2-5.2a.7.7 0 0 0-1.07.6z"
                fill="currentColor"
              />
            </svg>
          </i>
        </a>
      </div>
    </div>
  );
}
