import { describe, expect, it } from 'vitest';
import { medianScores, middle, runAtMedian, scoreOf } from './lighthouse-scores.mjs';

const run = (performance: number, seo = 1) => ({
  categories: { performance: { score: performance }, seo: { score: seo } },
});

describe('the Lighthouse gate scores', () => {
  it('score each category by its median across the runs', () => {
    // The CI run Lighthouse's computeMedianRun scored as 99 (2026-12-21).
    const runs = [run(1), run(1), run(0.99)];
    expect(medianScores(runs)).toEqual({ performance: 100, seo: 100 });
  });

  it('still fail when most runs miss the bar', () => {
    expect(medianScores([run(0.99), run(1), run(0.98)]).performance).toBe(99);
  });

  it('take the lower middle score of an even number of runs, to stay strict', () => {
    expect(middle([100, 99, 100, 98])).toBe(99);
    expect(() => middle([])).toThrow('No runs to score');
  });

  it('round a score to a whole number out of 100, and count a missing category as 0', () => {
    expect(scoreOf(run(0.995), 'performance')).toBe(100);
    expect(scoreOf(run(0.994), 'performance')).toBe(99);
    expect(scoreOf(run(1), 'agentic-browsing')).toBe(0);
  });

  it('find the run that scored the median, for its report and audits', () => {
    const runs = [run(1), run(0.99), run(1)];
    expect(runAtMedian(runs, 'performance', medianScores(runs))).toBe(runs[0]);
    expect(runAtMedian(runs, 'performance', { performance: 99 })).toBe(runs[1]);
    expect(() => runAtMedian(runs, 'performance', { performance: 50 })).toThrow(
      'No run scored the median 50 in performance',
    );
  });
});
