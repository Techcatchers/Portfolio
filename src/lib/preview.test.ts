import { describe, expect, it } from 'vitest';
import { profile, publications } from '@/content';
import { initialsOf, previewFacts, previewImage } from './preview';

describe('initialsOf', () => {
  it('takes the first letter of each part', () => {
    expect(initialsOf('Rishabh Agrawal')).toBe('RA');
    expect(initialsOf('  ada  lovelace ')).toBe('AL');
  });
});

describe('previewFacts', () => {
  const now = new Date(2028, 5, 1);

  it('says who, what, how long and where, from the content', () => {
    const facts = previewFacts(profile, publications, now);
    expect(facts.name).toBe(profile.name);
    expect(facts.role).toBe(`${profile.title} · 8+ years`);
    expect(facts.headline).toBe(profile.headline);
    expect(facts.place).toBe(`${profile.location} · ${profile.availability}`);
    expect(facts.stats).toEqual(profile.stats);
  });

  it('leads with the paper, crediting a solo or shared author', () => {
    const paper = publications[0];
    expect(paper).toBeDefined();
    if (!paper) return;
    expect(previewFacts(profile, [paper], now).paper).toEqual({
      label: `Paper · ${paper.status} · Solo author`,
      title: paper.title,
    });
    const shared = { ...paper, credit: 'team' as const };
    expect(previewFacts(profile, [shared], now).paper?.label).toMatch(/Co-authored$/);
    expect(previewFacts(profile, [], now).paper).toBeUndefined();
  });
});

describe('previewImage', () => {
  it('points at og.png, versioned by what the image says', () => {
    const now = new Date(2028, 5, 1);
    const image = previewImage(profile, publications, now);
    expect(image).toMatchObject({ width: 1200, height: 630, type: 'image/png' });
    expect(image.url).toMatch(/^og\.png\?v=[0-9a-f]{10}$/);
    expect(image.alt).toBe(`${profile.name}, ${profile.title}: ${profile.headline}`);
    // Same facts, same URL; new facts (a year later), a new URL.
    expect(previewImage(profile, publications, now).url).toBe(image.url);
    expect(previewImage(profile, publications, new Date(2029, 5, 1)).url).not.toBe(image.url);
  });
});
