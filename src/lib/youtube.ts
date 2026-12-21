/**
 * YouTube's IFrame player API, loaded only when someone presses play, from the same
 * privacy-enhanced host the Vaultie Trades invite page uses.
 */

export const YOUTUBE_API = 'https://www.youtube.com/iframe_api';
export const YOUTUBE_HOST = 'https://www.youtube-nocookie.com';

/** The player states we react to (YT.PlayerState). */
export const PlayerState = { ENDED: 0, PLAYING: 1, PAUSED: 2 } as const;

export interface YouTubePlayer {
  playVideo(): void;
  destroy(): void;
}

export interface PlayerOptions {
  host: string;
  videoId: string;
  playerVars: Record<string, number>;
  events: {
    onReady?: (event: { target: YouTubePlayer }) => void;
    onStateChange?: (event: { data: number; target: YouTubePlayer }) => void;
  };
}

export interface YouTubeApi {
  Player: new (element: HTMLElement, options: PlayerOptions) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
    /** The video pressed before the page was ready (its YouTube id), set by the boot script. */
    videoPending?: string;
    /** Set once the videos' own click handlers are attached. */
    videoReady?: boolean;
  }
}

let loading: Promise<YouTubeApi> | null = null;

/** Loads the API once; later calls share the same promise. */
export function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  loading ??= new Promise<YouTubeApi>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YouTube API loaded without a Player'));
    };
    const script = document.createElement('script');
    script.src = YOUTUBE_API;
    script.async = true;
    script.onerror = () => {
      loading = null;
      reject(new Error('Could not load the YouTube player'));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** For tests: forget a previous load. */
export function resetYouTubeApi(): void {
  loading = null;
}
