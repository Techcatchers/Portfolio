import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { projects } from '@/content';
import { PlayerState, resetYouTubeApi, YOUTUBE_API, YOUTUBE_HOST } from '@/lib/youtube';
import type { PlayerOptions, YouTubeApi } from '@/lib/youtube';
import { TrailerFacade, watchUrl } from './TrailerFacade';

const video = {
  youtubeId: 'QDVE9UOqQV4',
  title: 'Vaultie Trades: Card Tycoon trailer',
  duration: '1:00',
  poster: '/images/vaultie-trailer.jpg',
};

/** A stand-in for YouTube's IFrame API that records what the page asks of it. */
function installFakeYouTube() {
  const player = { playVideo: vi.fn(), destroy: vi.fn() };
  const created: { options: PlayerOptions; events: PlayerOptions['events'] }[] = [];
  const Player = vi.fn(function (this: unknown, _el: HTMLElement, options: PlayerOptions) {
    created.push({ options, events: options.events });
    return player;
  }) as unknown as YouTubeApi['Player'];
  const ready = () => {
    window.YT = { Player };
    act(() => {
      window.onYouTubeIframeAPIReady?.();
    });
  };
  return { player, created, ready };
}

// The cover is hidden while the video plays, and hidden elements have no accessible name,
// so tests find it by its class; the first test checks its name while it shows.
const cover = () => {
  const element = document.querySelector('.film a.play');
  if (!(element instanceof HTMLAnchorElement)) throw new Error('No trailer cover');
  return element;
};
const apiScript = () => document.head.querySelector(`script[src="${YOUTUBE_API}"]`);

describe('TrailerFacade', () => {
  beforeEach(() => {
    resetYouTubeApi();
    delete window.YT;
    delete window.onYouTubeIframeAPIReady;
    delete window.trailerPending;
    document.head.querySelectorAll('script').forEach((script) => {
      script.remove();
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the poster and play button, and loads nothing from YouTube', () => {
    const { container } = render(<TrailerFacade video={video} />);
    expect(
      screen.getByRole('link', { name: 'Play the trailer: Vaultie Trades: Card Tycoon trailer' }),
    ).toHaveAttribute('href', 'https://youtu.be/QDVE9UOqQV4');
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      '/Portfolio/images/vaultie-trailer.jpg',
    );
    expect(apiScript()).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('plays on the page from the no-cookie host, like the invite page', async () => {
    const youtube = installFakeYouTube();
    render(<TrailerFacade video={video} />);
    fireEvent.click(cover());

    expect(apiScript()).not.toBeNull();
    expect(cover()).not.toBeVisible();
    youtube.ready();
    await vi.waitFor(() => {
      expect(youtube.created).toHaveLength(1);
    });
    expect(youtube.created[0]?.options).toMatchObject({
      host: YOUTUBE_HOST,
      videoId: 'QDVE9UOqQV4',
      playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
    });
  });

  it('brings the poster back on pause, and plays on from it', async () => {
    const youtube = installFakeYouTube();
    render(<TrailerFacade video={video} />);
    fireEvent.click(cover());
    youtube.ready();
    await vi.waitFor(() => {
      expect(youtube.created).toHaveLength(1);
    });
    const events = youtube.created[0]?.events;

    act(() => {
      events?.onReady?.({ target: youtube.player });
    });
    expect(youtube.player.playVideo).toHaveBeenCalledTimes(1);

    act(() => {
      events?.onStateChange?.({ data: PlayerState.PAUSED, target: youtube.player });
    });
    expect(cover()).toBeVisible();

    fireEvent.click(cover());
    expect(youtube.player.playVideo).toHaveBeenCalledTimes(2);
    expect(youtube.created).toHaveLength(1);
  });

  it('plays a tap that came before the page was ready', async () => {
    window.trailerPending = true;
    render(<TrailerFacade video={video} />);
    await vi.waitFor(() => {
      expect(apiScript()).not.toBeNull();
    });
    expect(window.trailerPending).toBe(false);
    expect(window.trailerReady).toBe(true);
    expect(cover()).not.toBeVisible();
  });

  it('offers YouTube when the player fails to load', async () => {
    render(<TrailerFacade video={video} />);
    fireEvent.click(cover());
    act(() => {
      apiScript()?.dispatchEvent(new Event('error'));
    });
    expect(await screen.findByRole('status')).toHaveTextContent('The player could not load.');
    expect(screen.getByRole('link', { name: 'Watch the trailer on YouTube' })).toHaveAttribute(
      'href',
      watchUrl('QDVE9UOqQV4'),
    );
    expect(cover()).toBeVisible();
  });

  it('lets a modified click open YouTube in a new tab instead', () => {
    render(<TrailerFacade video={video} />);
    let defaultPrevented = true;
    // The component leaves the click alone; stop jsdom from trying to navigate.
    document.addEventListener(
      'click',
      (event) => {
        defaultPrevented = event.defaultPrevented;
        event.preventDefault();
      },
      { once: true },
    );
    fireEvent.click(cover(), { metaKey: true });
    expect(defaultPrevented).toBe(false);
    expect(apiScript()).toBeNull();
  });

  it('is wired to the Vaultie Trades trailer in the content', () => {
    expect(projects.find((p) => p.featured)?.video?.youtubeId).toBe('QDVE9UOqQV4');
  });
});
