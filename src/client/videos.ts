import { NEW_TAB } from '@/lib/links';
import { loadYouTubeApi, PlayerState, YOUTUBE_HOST } from '@/lib/youtube';
import type { YouTubePlayer } from '@/lib/youtube';

/**
 * Plays each video on the page: nothing comes from YouTube until someone presses play.
 * Then YouTube's privacy-enhanced player plays in the poster's place, and the poster
 * comes back when the video pauses or ends; pressing it again plays on.
 */
export function startVideos(): void {
  const starts = new Map<string, () => void>();
  for (const film of document.querySelectorAll<HTMLElement>('[data-film]')) {
    const cover = film.querySelector<HTMLAnchorElement>('a[data-video]');
    const id = cover?.dataset.video;
    if (!cover || !id) continue;
    const start = setUp(film, cover, id);
    starts.set(id, start);
    cover.addEventListener('click', (event) => {
      // A modified click (new tab or window) goes to YouTube as usual.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.button !== 0) return;
      event.preventDefault();
      start();
    });
  }
  // From here on these handlers take over from the boot script. If a video was tapped
  // before the page was ready, it plays now.
  window.videoReady = true;
  const pending = window.videoPending;
  window.videoPending = undefined;
  if (pending) starts.get(pending)?.();
}

/** Returns what pressing play on this video does. */
function setUp(film: HTMLElement, cover: HTMLAnchorElement, id: string): () => void {
  let player: YouTubePlayer | undefined;
  let starting = false;
  let problem: HTMLElement | undefined;

  return () => {
    cover.hidden = true;
    problem?.remove();
    if (player) {
      player.playVideo();
      return;
    }
    if (starting) return;
    starting = true;
    loadYouTubeApi()
      .then((api) => {
        // YouTube swaps this element for its iframe.
        const box = document.createElement('div');
        box.className = 'film-box';
        film.prepend(box);
        player = new api.Player(box, {
          host: YOUTUBE_HOST,
          videoId: id,
          playerVars: { autoplay: 1, playsinline: 1, rel: 0, iv_load_policy: 3 },
          events: {
            onReady: (ready) => {
              ready.target.playVideo();
            },
            onStateChange: ({ data }) => {
              if (data === PlayerState.PAUSED || data === PlayerState.ENDED) cover.hidden = false;
            },
          },
        });
      })
      .catch(() => {
        starting = false;
        cover.hidden = false;
        problem = couldNotLoad(cover.href);
        film.after(problem);
      });
  };
}

function couldNotLoad(url: string): HTMLElement {
  const note = document.createElement('p');
  note.setAttribute('role', 'status');
  note.className = 'text-sm';
  const link = document.createElement('a');
  link.href = url;
  for (const [name, value] of Object.entries(NEW_TAB)) link.setAttribute(name, value);
  link.textContent = 'Watch it on YouTube';
  note.append('The player could not load. ', link, '.');
  return note;
}
