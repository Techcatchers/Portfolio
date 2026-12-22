import { careerProgress, fillYears, monthStart } from '@/lib/career';

/**
 * Text with `{years}` filled in from the month of the build, so search engines and
 * visitors without JavaScript read a sensible number. `src/client/years.ts` then fills it
 * in from the visitor's own date, so the count climbs by itself.
 */
export function CareerYears({
  text,
  start,
  buildMonth,
}: {
  text: string;
  /** The career start, `YYYY-MM`. */
  start: string;
  /** The month the page was built, `YYYY-MM`. */
  buildMonth: string;
}) {
  return (
    <span data-career-start={start} data-career-text={text} suppressHydrationWarning>
      {fillYears(text, careerProgress(start, monthStart(buildMonth)).years)}
    </span>
  );
}
