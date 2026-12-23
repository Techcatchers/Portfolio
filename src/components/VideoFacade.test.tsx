import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startVideos } from '@/client/videos';
import { projects } from '@/content';
import { PlayerState, resetYouTubeApi, YOUTUBE_API, YOUTUBE_HOST } from '@/lib/youtube';
import type { PlayerOptions, YouTubeApi } from '@/lib/youtube';
import { VideoFacade, watchUrl } from './VideoFacade';

const video = {
  youtubeId: '-lkOjXBaiF8',
  title: 'Vaultie Trades: Card Tycoon trailer',
  duration: '1:00',
  poster: '/images/vaultie-trailer.jpg',
};

/** The card as the page shows it, with its script started. */
function renderFilm() {
  const result = render(<VideoFacade video={video} sizes="100vw" vaultie />);
  startVideos();
  return result;
}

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
    window.onYouTubeIframeAPIReady?.();
  };
  return { player, created, ready };
}

// The cover is hidden while the video plays, and hidden elements have no accessible name,
// so tests find it by its class; the first test checks its name while it shows.
const cover = () => {
  const element = document.querySelector('.film a.play');
  if (!(element instanceof HTMLAnchorElement)) throw new Error('No video cover');
  return element;
};
const apiScript = () => document.head.querySelector(`script[src="${YOUTUBE_API}"]`);

describe('VideoFacade', () => {
  beforeEach(() => {
    resetYouTubeApi();
    delete window.YT;
    delete window.onYouTubeIframeAPIReady;
    delete window.videoPending;
    delete window.videoReady;
    document.head.querySelectorAll('script').forEach((script) => {
      script.remove();
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the poster and play button, and loads nothing from YouTube', () => {
    const { container } = renderFilm();
    expect(
      screen.getByRole('link', { name: 'Play Vaultie Trades: Card Tycoon trailer' }),
    ).toHaveAttribute('href', 'https://youtu.be/-lkOjXBaiF8');
    expect(container.querySelector('img')).toHaveAttribute('src', '/images/vaultie-trailer.jpg');
    expect(apiScript()).toBeNull();
    expect(container.querySelector('iframe')).toBeNull();
  });

  it('plays on the page from the no-cookie host, like the invite page', async () => {
    const youtube = installFakeYouTube();
    renderFilm();
    fireEvent.click(cover());

    expect(apiScript()).not.toBeNull();
    expect(cover()).not.toBeVisible();
    youtube.ready();
    await vi.waitFor(() => {
      expect(youtube.created).toHaveLength(1);
    });
    expect(youtube.created[0]?.options).toMatchObject({
      host: YOUTUBE_HOST,
      videoId: '-lkOjXBaiF8',
      playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
    });
  });

  it('brings the poster back on pause, and plays on from it', async () => {
    const youtube = installFakeYouTube();
    renderFilm();
    fireEvent.click(cover());
    youtube.ready();
    await vi.waitFor(() => {
      expect(youtube.created).toHaveLength(1);
    });
    const events = youtube.created[0]?.events;

    events?.onReady?.({ target: youtube.player });
    expect(youtube.player.playVideo).toHaveBeenCalledTimes(1);

    events?.onStateChange?.({ data: PlayerState.PAUSED, target: youtube.player });
    expect(cover()).toBeVisible();

    fireEvent.click(cover());
    expect(youtube.player.playVideo).toHaveBeenCalledTimes(2);
    expect(youtube.created).toHaveLength(1);
  });

  it('plays a tap that came before the page was ready', async () => {
    window.videoPending = '-lkOjXBaiF8';
    renderFilm();
    await vi.waitFor(() => {
      expect(apiScript()).not.toBeNull();
    });
    expect(window.videoPending).toBeUndefined();
    expect(window.videoReady).toBe(true);
    expect(cover()).not.toBeVisible();
  });

  it('leaves an early tap on another video to that video', () => {
    window.videoPending = 'iy4ubzKB9iE';
    renderFilm();
    expect(apiScript()).toBeNull();
    expect(cover()).toBeVisible();
  });

  it("frames the Vaultie Trades trailer as the invite page does, and others in the site's look", () => {
    const { container, rerender } = render(<VideoFacade video={video} sizes="100vw" vaultie />);
    expect(container.querySelector('.film')).toHaveClass('film-vaultie');
    rerender(<VideoFacade video={video} sizes="100vw" />);
    expect(container.querySelector('.film')).not.toHaveClass('film-vaultie');
  });

  it('offers YouTube when the player fails to load', async () => {
    renderFilm();
    fireEvent.click(cover());
    apiScript()?.dispatchEvent(new Event('error'));
    expect(await screen.findByRole('status')).toHaveTextContent('The player could not load.');
    const link = screen.getByRole('link', { name: 'Watch it on YouTube' });
    expect(link).toHaveAttribute('href', watchUrl('-lkOjXBaiF8'));
    expect(link).toHaveAttribute('target', '_blank');
    expect(cover()).toBeVisible();
  });

  it('tries again after a failure, and clears the message', async () => {
    const youtube = installFakeYouTube();
    renderFilm();
    fireEvent.click(cover());
    apiScript()?.dispatchEvent(new Event('error'));
    await screen.findByRole('status');
    fireEvent.click(cover());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    youtube.ready();
    await vi.waitFor(() => {
      expect(youtube.created).toHaveLength(1);
    });
  });

  it('lets a modified click open YouTube in a new tab instead', () => {
    renderFilm();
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
    expect(projects.find((p) => p.featured)?.video?.youtubeId).toBe('-lkOjXBaiF8');
  });
});
