/**
 * How the Lighthouse gate (lighthouse.mjs) scores a preset's runs: each category's median
 * score across the runs, as Lighthouse CI's `median` aggregation does. Not Lighthouse's
 * computeMedianRun, which picks the run whose first paint and interactive times are
 * nearest the medians rather than the median score: on 2026-12-21 it scored runs of
 * 100 / 100 / 99 as 99 and failed the build.
 */

/** A category's score in one run (a Lighthouse result), out of 100. */
export function scoreOf(lhr, id) {
  return Math.round((lhr.categories[id]?.score ?? 0) * 100);
}

/** The median score; with an even number of runs, the lower middle one, so it stays strict. */
export function middle(values) {
  if (values.length === 0) throw new Error('No runs to score');
  return [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) / 2)];
}

/** Every category's median score across the runs. */
export function medianScores(results) {
  return Object.fromEntries(
    Object.keys(results[0]?.categories ?? {}).map((id) => [
      id,
      middle(results.map((lhr) => scoreOf(lhr, id))),
    ]),
  );
}

/** The run that scored a category's median: its report is the one saved, and its audits explain a miss. */
export function runAtMedian(results, id, scores) {
  const run = results.find((lhr) => scoreOf(lhr, id) === scores[id]);
  if (!run) throw new Error(`No run scored the median ${String(scores[id])} in ${id}`);
  return run;
}

/**
 * The rating of a typical CI machine: the median Lighthouse `benchmarkIndex` over 15 CI
 * runs (2026-12-21 and 22), which ranged from 2,305 to 4,049.
 */
export const TYPICAL_RATING = 2900;

/**
 * How much to slow the CPU down on a machine with this rating, so that every machine tests
 * the same imaginary device. Lighthouse multiplies the machine's own times by a fixed
 * number (4 for its phone), whatever the machine, so a slow runner tests a slower phone:
 * of those 15 runs, five of the seven slowest scored 99 and seven of the eight fastest
 * scored 100. Its guide says to calibrate (docs/throttling.md). In proportion, both ways:
 * a slow machine is slowed less, and a fast one more. The bar itself never moves.
 */
export function cpuSlowdown(standard, rating) {
  if (!(rating > 0)) throw new Error(`Not a machine rating: ${String(rating)}`);
  return Math.round(((standard * rating) / TYPICAL_RATING) * 100) / 100;
}
