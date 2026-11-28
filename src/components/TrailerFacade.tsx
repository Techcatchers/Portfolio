'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { Video } from '@/content';
import { asset } from '@/lib/paths';
import { loadYouTubeApi, PlayerState, YOUTUBE_HOST } from '@/lib/youtube';
import type { YouTubePlayer } from '@/lib/youtube';

export function watchUrl(youtubeId: string): string {
  return `https://youtu.be/${youtubeId}`;
}

/**
 * The Vaultie Trades player, as on the game's invite page: our poster and the gold
 * play button, and nothing from YouTube until someone presses play. Then YouTube's
 * privacy-enhanced player plays here on the page, and the poster comes back when the
 * video pauses or ends; pressing it again plays on. Without JavaScript the poster is
 * a plain link to the video.
 */
export function TrailerFacade({ video }: { video: Video }) {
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
    window.trailerReady = true;
    let timer: number | undefined;
    if (window.trailerPending) {
      window.trailerPending = false;
      // A tap that came before the page was ready: play it now.
      timer = window.setTimeout(start, 0);
    }
    return () => {
      window.clearTimeout(timer);
      window.trailerReady = false;
      player.current?.destroy();
    };
  }, [start]);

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
      <div className="film">
        <div ref={holder} className="film-box" />
        <a
          href={watchUrl(video.youtubeId)}
          onClick={play}
          data-trailer=""
          hidden={!covered}
          aria-label={`Play the trailer: ${video.title}`}
          className="play"
        >
          <Image
            src={asset(video.poster)}
            alt=""
            width={1280}
            height={720}
            sizes="(min-width: 1024px) 720px, 100vw"
            loading="lazy"
            unoptimized
          />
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
        <p role="status" className="text-sm text-muted">
          The player could not load.{' '}
          <a href={watchUrl(video.youtubeId)}>Watch the trailer on YouTube</a>.
        </p>
      )}
    </div>
  );
}
