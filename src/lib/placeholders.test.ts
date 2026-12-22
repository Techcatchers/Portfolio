import { describe, expect, it } from 'vitest';
import { findPlaceholders, isPlaceholder, launchBlockers, placeholderKey } from './placeholders';

describe('isPlaceholder', () => {
  it.each(['[ARXIV_URL]', '[A]', '[PAPER_VENUE2]'])('accepts %s', (value) => {
    expect(isPlaceholder(value)).toBe(true);
  });

  it.each(['https://arxiv.org', '[arxiv_url]', 'ARXIV_URL', '[ARXIV URL]', 'see [ARXIV_URL]', ''])(
    'rejects %j',
    (value) => {
      expect(isPlaceholder(value)).toBe(false);
    },
  );
});

describe('placeholderKey', () => {
  it('returns the key of a placeholder', () => {
    expect(placeholderKey('[VAULTIE_TRAILER_URL]')).toBe('VAULTIE_TRAILER_URL');
  });

  it('returns null for a real value', () => {
    expect(placeholderKey('https://play.google.com')).toBeNull();
  });
});

describe('findPlaceholders', () => {
  it('finds placeholders anywhere in nested content, with their paths', () => {
    const content = {
      projects: [
        { links: [{ href: 'https://example.com' }, { href: '[ARXIV_URL]' }] },
        { venue: '[PAPER_VENUE]' },
      ],
      note: 'Proof: [HACKERNOON_TOP30_URL] and [OG_IMAGE]',
      count: 3,
      empty: null,
    };

    expect(findPlaceholders(content)).toEqual([
      { key: 'ARXIV_URL', path: '$.projects[0].links[1].href' },
      { key: 'PAPER_VENUE', path: '$.projects[1].venue' },
      { key: 'HACKERNOON_TOP30_URL', path: '$.note' },
      { key: 'OG_IMAGE', path: '$.note' },
    ]);
  });

  it('returns nothing for content with no placeholders', () => {
    expect(findPlaceholders({ a: ['b', 1, true, null] })).toEqual([]);
  });
});

describe('launchBlockers', () => {
  it('lets through only the arXiv link, which the page shows dashed until filled', () => {
    const hits = [
      { key: 'ARXIV_URL', path: '$.links[0].href' },
      { key: 'PAPER_VENUE', path: '$.venue' },
      { key: 'GFG_PROFILE_URL', path: '$.links[1].href' },
    ];
    expect(launchBlockers(hits)).toEqual([
      { key: 'PAPER_VENUE', path: '$.venue' },
      { key: 'GFG_PROFILE_URL', path: '$.links[1].href' },
    ]);
  });
});
