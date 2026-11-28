import { describe, expect, it } from 'vitest';
import {
  formatDuration,
  formatRange,
  formatMonthOf,
  formatYearMonth,
  monthsBetween,
  parseYearMonth,
  shortRange,
  yearsSince,
} from './dates';

const NOV_2026 = new Date(Date.UTC(2026, 10, 28));

describe('parseYearMonth', () => {
  it('parses YYYY-MM', () => {
    expect(parseYearMonth('2021-04')).toEqual({ year: 2021, month: 4 });
  });

  it.each(['2021-4', '2021-13', '2021-00', '21-04', 'April 2021'])('rejects %j', (value) => {
    expect(() => parseYearMonth(value)).toThrow(/YYYY-MM/);
  });
});

describe('formatting', () => {
  it('formats a month', () => {
    expect(formatYearMonth('2019-07')).toBe('Jul 2019');
  });

  it('formats the month of a full date', () => {
    expect(formatMonthOf('2023-12-01')).toBe('Dec 2023');
    expect(formatMonthOf('2018-10-22')).toBe('Oct 2018');
  });

  it.each(['2023-12', '2023-12-32', '2023-13-01', '1 Dec 2023'])('rejects the date %j', (value) => {
    expect(() => formatMonthOf(value)).toThrow(/YYYY-MM-DD/);
  });

  it('formats a closed range', () => {
    expect(formatRange('2021-04', '2023-11')).toBe('Apr 2021 - Nov 2023');
  });

  it('formats an open range as "now"', () => {
    expect(formatRange('2025-11', null)).toBe('Nov 2025 - now');
  });
});

describe('monthsBetween', () => {
  it('counts both the first and the last month', () => {
    expect(monthsBetween('2025-07', '2025-09')).toBe(3);
    expect(monthsBetween('2021-04', '2023-11')).toBe(32);
  });

  it('runs an open range up to now', () => {
    expect(monthsBetween('2025-11', null, NOV_2026)).toBe(13);
  });

  it('rejects a range that ends before it starts', () => {
    expect(() => monthsBetween('2024-05', '2024-01')).toThrow(/ends before it starts/);
  });
});

describe('formatDuration', () => {
  it.each([
    [6, '6m'],
    [12, '1y'],
    [32, '2y 8m'],
  ])('%i months reads %s', (months, expected) => {
    expect(formatDuration(months)).toBe(expected);
  });
});

describe('yearsSince', () => {
  it('counts full years only', () => {
    expect(yearsSince('2019-07', NOV_2026)).toBe(7);
    expect(yearsSince('2019-12', new Date(Date.UTC(2026, 10, 1)))).toBe(6);
  });
});

describe('shortRange', () => {
  it.each([
    ['2025-11', null, '2025-now'],
    ['2025-07', '2025-09', '2025'],
    ['2021-04', '2023-11', '2021-23'],
  ])('%s to %s reads %s', (start, end, expected) => {
    expect(shortRange(start, end)).toBe(expected);
  });
});
