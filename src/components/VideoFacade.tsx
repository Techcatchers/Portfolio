'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { Video } from '@/content';
import { webpSrcSet } from '@/lib/images';
import { asset } from '@/lib/paths';
import { loadYouTubeApi, PlayerState, YOUTUBE_HOST } from '@/lib/youtube';
import type { YouTubePlayer } from '@/lib/youtube';

export function watchUrl(youtubeId: string): string {
  return `https://youtu.be/${youtubeId}`;
}

/**
 * A video that plays on the page, as on the Vaultie Trades invite page: our poster and a
 * lime play button, and nothing from YouTube until someone presses play. Then YouTube's
 * privacy-enhanced player plays here, and the poster comes back when the video pauses
 * or ends; pressing it again plays on. Without JavaScript the poster is a plain link to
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
  const [covered, setCovered] = useState(true);
  const [failed, setFailed] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const player = useRef<YouTubePlayer | null>(null);
  const starting = useRef(false);

  const start = useCallback(() => {
    setCovered(false);
    setFailed(false);
    if (player.current) {
      player.current.playVideo();
      return;
    }
    if (starting.current) return;
    starting.current = true;
    loadYouTubeApi()
      .then((api) => {
        const parent = holder.current;
        if (!parent) return;
        // YouTube swaps this element for its iframe, so React never owns it.
        const box = document.createElement('div');
        box.className = 'film-box';
        parent.appendChild(box);
        player.current = new api.Player(box, {
          host: YOUTUBE_HOST,
          videoId: video.youtubeId,
          playerVars: { autoplay: 1, playsinline: 1, rel: 0, iv_load_policy: 3 },
          events: {
            onReady: (ready) => {
              ready.target.playVideo();
            },
            onStateChange: (change) => {
              if (change.data === PlayerState.PAUSED || change.data === PlayerState.ENDED) {
                setCovered(true);
              }
            },
          },
        });
      })
      .catch(() => {
        starting.current = false;
        setCovered(true);
        setFailed(true);
      });
  }, [video.youtubeId]);

  useEffect(() => {
    // From here on the click handler below takes over from the boot script.
    window.videoReady = true;
    let timer: number | undefined;
    if (window.videoPending === video.youtubeId) {
      window.videoPending = undefined;
      // A tap on this video that came before the page was ready: play it now.
      timer = window.setTimeout(start, 0);
    }
    return () => {
      window.clearTimeout(timer);
      window.videoReady = false;
      player.current?.destroy();
    };
  }, [start, video.youtubeId]);

  const play = (event: MouseEvent<HTMLAnchorElement>) => {
    // A modified click (new tab or window) goes to YouTube as usual.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    start();
  };

  return (
    <div className="flex flex-col gap-2">
      <div className={vaultie ? 'film film-vaultie' : 'film'}>
        <div ref={holder} className="film-box" />
        <a
          href={watchUrl(video.youtubeId)}
          onClick={play}
          data-video={video.youtubeId}
          hidden={!covered}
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
      {failed && (
        <p role="status" className="text-muted text-sm">
          The player could not load. <a href={watchUrl(video.youtubeId)}>Watch it on YouTube</a>.
        </p>
      )}
    </div>
  );
}
