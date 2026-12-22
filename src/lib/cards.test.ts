import { describe, expect, it } from 'vitest';
import { achievements } from '@/content';
import { cornerIndex } from './cards';

describe('cornerIndex', () => {
  it('takes the number that leads a value', () => {
    expect(cornerIndex('₹4M a year')).toBe('₹4M');
    expect(cornerIndex('12M+ a month')).toBe('12M+');
    expect(cornerIndex('0 downtime')).toBe('0');
  });

  it('keeps a "more than" sign and drops an "about" one', () => {
    expect(cornerIndex('>90% accuracy')).toBe('>90%');
    expect(cornerIndex('~90× cheaper')).toBe('90×');
  });

  it('copes with spacing and a value of one word', () => {
    expect(cornerIndex('  2×  checkout ')).toBe('2×');
    expect(cornerIndex('100M+')).toBe('100M+');
  });

  it('fits every achievement in a card corner', () => {
    for (const item of achievements) {
      expect(cornerIndex(item.value).length, item.value).toBeGreaterThan(0);
      expect(cornerIndex(item.value).length, item.value).toBeLessThanOrEqual(5);
    }
  });
});
