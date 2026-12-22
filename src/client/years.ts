import { careerProgress, fillYears, monthKey, monthStart } from '@/lib/career';

/**
 * Fills my years of experience in from the visitor's own date, so the number climbs by
 * itself. The HTML carries the number from the build, for everyone without the script.
 */
export function fillCareerYears(now: Date): void {
  const month = monthStart(monthKey(now));
  for (const node of document.querySelectorAll<HTMLElement>('[data-career-start]')) {
    const { careerStart = '', careerText = '' } = node.dataset;
    const text = fillYears(careerText, careerProgress(careerStart, month).years);
    if (node.textContent !== text) node.textContent = text;
  }
}
