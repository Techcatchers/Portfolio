'use client';

import { careerProgress, fillYears, formatCareer, monthStart } from '@/lib/career';
import { useMonth } from './useMonth';

interface ClockProps {
  /** The career start, `YYYY-MM`. */
  start: string;
  /** The month the page was built, `YYYY-MM`, used for the static HTML. */
  buildMonth: string;
}

function useCareer({ start, buildMonth }: ClockProps) {
  return careerProgress(start, monthStart(useMonth(buildMonth)));
}

/** Text with `{years}` filled in from today's date. */
export function CareerYears({ text, ...clock }: ClockProps & { text: string }) {
  return <>{fillYears(text, useCareer(clock).years)}</>;
}

/** The "LV 7" badge on the player card. */
export function CareerLevelBadge(clock: ClockProps) {
  const { years } = useCareer(clock);
  return (
    <span className="absolute -right-3 -bottom-2.5 bg-accent px-2.5 py-1 font-display text-sm font-bold text-on-accent cut-8">
      LV {years}
    </span>
  );
}

/** Career XP: time in the current level, and how long until the next. */
export function CareerMeter(clock: ClockProps) {
  const career = useCareer(clock);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-3 font-mono text-[13px] text-muted">
        <span>Career XP</span>
        <span>
          {formatCareer(career)} · Lv {career.years + 1} in {career.untilNext} mo
        </span>
      </div>
      <div
        className="h-2.5 bg-track"
        role="progressbar"
        aria-label={`Career level ${String(career.years)}`}
        aria-valuemin={0}
        aria-valuemax={12}
        aria-valuenow={career.months}
        aria-valuetext={`${formatCareer(career)}, level ${String(career.years + 1)} in ${String(career.untilNext)} months`}
      >
        <div
          className="xp-fill h-2.5 bg-accent"
          style={{ width: `${String(Math.max(2, Math.round(career.progress * 100)))}%` }}
        />
      </div>
    </div>
  );
}
