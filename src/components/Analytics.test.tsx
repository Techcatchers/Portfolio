import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { addBeacon } from '@/lib/analytics';
import { Analytics } from './Analytics';

vi.mock('@/lib/analytics', () => ({ addBeacon: vi.fn() }));

describe('Analytics', () => {
  it('asks for the beacon with the page host once mounted, and takes it away on unmount', () => {
    const script = document.createElement('script');
    document.body.append(script);
    vi.mocked(addBeacon).mockReturnValue(script);

    const { container, unmount } = render(<Analytics />);
    expect(container).toBeEmptyDOMElement();
    expect(addBeacon).toHaveBeenCalledWith(document, window.location.hostname);

    unmount();
    expect(script.isConnected).toBe(false);
  });

  it('copes with no beacon, as anywhere but the live site', () => {
    vi.mocked(addBeacon).mockReturnValue(null);
    const { unmount } = render(<Analytics />);
    expect(() => {
      unmount();
    }).not.toThrow();
  });
});
