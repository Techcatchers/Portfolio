import { describe, expect, it } from 'vitest';
import { isOutside } from './links';

describe('isOutside', () => {
  it.each(['https://github.com/techcatchers', 'http://example.com', 'HTTPS://EXAMPLE.COM'])(
    'is true for another site: %s',
    (href) => {
      expect(isOutside(href)).toBe(true);
    },
  );

  it.each(['#research', '/', './', 'mailto:me@example.com', '[ARXIV_URL]'])(
    'is false for %s',
    (href) => {
      expect(isOutside(href)).toBe(false);
    },
  );
});
