import { beforeEach, describe, expect, it } from 'vitest';
import { loadYouTubeApi, resetYouTubeApi, YOUTUBE_API } from './youtube';
import type { YouTubeApi } from './youtube';

const fakeApi = { Player: function Player() {} } as unknown as YouTubeApi;

describe('loadYouTubeApi', () => {
  beforeEach(() => {
    resetYouTubeApi();
    delete window.YT;
    delete window.onYouTubeIframeAPIReady;
    document.head.querySelectorAll('script').forEach((script) => {
      script.remove();
    });
  });

  it('adds the API script once and resolves when YouTube is ready', async () => {
    const first = loadYouTubeApi();
    const second = loadYouTubeApi();
    expect(second).toBe(first);
    expect(document.head.querySelectorAll(`script[src="${YOUTUBE_API}"]`)).toHaveLength(1);
    window.YT = fakeApi;
    window.onYouTubeIframeAPIReady?.();
    await expect(first).resolves.toBe(fakeApi);
  });

  it('resolves straight away when the API is already there', async () => {
    window.YT = fakeApi;
    await expect(loadYouTubeApi()).resolves.toBe(fakeApi);
    expect(document.head.querySelector('script')).toBeNull();
  });

  it('rejects, and allows a retry, when the script fails', async () => {
    const attempt = loadYouTubeApi();
    document.head.querySelector('script')?.dispatchEvent(new Event('error'));
    await expect(attempt).rejects.toThrow(/Could not load/);
    expect(loadYouTubeApi()).not.toBe(attempt);
  });

  it('rejects if the API arrives without a Player', async () => {
    const attempt = loadYouTubeApi();
    window.onYouTubeIframeAPIReady?.();
    await expect(attempt).rejects.toThrow(/without a Player/);
  });
});
