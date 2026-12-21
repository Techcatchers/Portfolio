import { describe, expect, it } from 'vitest';
import { careerProgress, fillYears, formatCareer, monthKey, monthStart } from './career';

const at = (year: number, month: number) => new Date(Date.UTC(year, month - 1, 15));

describe('careerProgress', () => {
  it('is level 7, four months in, in November 2026 for a July 2019 start', () => {
    expect(careerProgress('2019-07', at(2026, 11))).toEqual({
      years: 7,
      months: 4,
      untilNext: 8,
      progress: 4 / 12,
    });
  });

  it('levels up by itself on the anniversary, with nobody editing a number', () => {
    expect(careerProgress('2019-07', at(2027, 6)).years).toBe(7);
    expect(careerProgress('2019-07', at(2027, 7))).toMatchObject({ years: 8, months: 0 });
    expect(careerProgress('2019-07', at(2031, 2)).years).toBe(11);
  });
});

describe('formatting', () => {
  it('reads like the HUD', () => {
    expect(formatCareer(careerProgress('2019-07', at(2026, 11)))).toBe('7 yrs 4 mo');
    expect(formatCareer(careerProgress('2019-07', at(2027, 7)))).toBe('8 yrs');
  });

  it('fills {years} wherever it appears', () => {
    expect(fillYears('{years}+ years, {years} levels', 7)).toBe('7+ years, 7 levels');
  });
});

describe('months', () => {
  it('round-trips a month key in UTC', () => {
    expect(monthKey(new Date(Date.UTC(2026, 10, 30, 23, 59)))).toBe('2026-11');
    expect(monthKey(monthStart('2026-02'))).toBe('2026-02');
  });
});
