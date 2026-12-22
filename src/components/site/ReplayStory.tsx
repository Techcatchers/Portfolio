import type { ReactNode } from 'react';
import { ArrowDownIcon } from './icons';

interface Step {
  title: string;
  text: string;
}

const RECORDED = [
  'type into Email',
  'type into Password',
  'click Sign in',
  'check: the dashboard shows',
];

/**
 * How the replay engine works, told as you scroll: an AI agent signs in to a test app
 * once, the engine records the steps, and every later run replays them with no model.
 * The browser drives it from the scroll position (scroll-driven animations), with no
 * script. Where those aren't supported, or with reduced motion, it is a plain figure:
 * the three steps listed and the sign-in shown done.
 *
 * The sign-in mock and the meters are a drawing, hidden from screen readers; the steps
 * say the same in words.
 */
export function ReplayStory({ steps }: { steps: readonly Step[] }) {
  return (
    <div className="story" role="group" aria-labelledby="story-title">
      <div className="story-stage">
        <div className="wrap story-grid">
          <div className="story-head flex flex-col gap-1.5">
            <h3 id="story-title" className="text-[clamp(1.625rem,4.5vw,2.125rem)] leading-[1.05]">
              How the replay engine works
            </h3>
            <p className="story-hint items-center gap-2 font-semibold text-lime">
              <ArrowDownIcon size={18} weight="bold" aria-hidden="true" />
              Scroll to see it run
            </p>
          </div>

          <div className="story-rail flex flex-col gap-1.5" aria-hidden="true">
            <div className="flex justify-between text-[13px] font-semibold text-mist">
              <span>1 Run</span>
              <span>2 Record</span>
              <span>3 Replay</span>
            </div>
            <div className="rail">
              <i />
            </div>
          </div>

          <ol className="story-steps">
            {steps.map((step, index) => (
              <li key={step.title} className={`step-${String(index + 1)} flex flex-col gap-0.5`}>
                <strong className="font-display text-[1.375rem] leading-none font-extrabold sm:text-[1.5rem]">
                  {index + 1}. {step.title}
                </strong>
                <span className="text-[15px] text-mist">{step.text}</span>
              </li>
            ))}
          </ol>

          <div
            className="story-meters flex flex-col gap-2.5 rounded-[14px] bg-felt p-3 text-[13px]"
            aria-hidden="true"
          >
            <div className="flex flex-col gap-1.5">
              <span className="font-semibold">First run, AI agent</span>
              <Meter label="LLM tokens">
                <i className="meter-first bg-epic" />
              </Meter>
              <Meter label="Time">
                <i className="meter-first bg-epic" />
              </Meter>
            </div>
            <div className="meter-replay flex flex-col gap-1.5">
              <span className="font-semibold text-lime">Every replay</span>
              <Meter label="LLM tokens" value="0" />
              <Meter label="Time" value="2.5× faster">
                <i className="half bg-lime" />
              </Meter>
            </div>
          </div>

          <div className="story-mock">
            <div className="mock" aria-hidden="true">
              <div className="flex h-7.5 items-center gap-1.5 bg-card-sage px-3">
                <span className="size-2 rounded-full bg-[#c9d6cd]" />
                <span className="size-2 rounded-full bg-[#c9d6cd]" />
                <span className="size-2 rounded-full bg-[#c9d6cd]" />
                <span className="ml-2 font-mono text-[11px] text-ink-muted">
                  your-app / sign in
                </span>
              </div>
              <div className="flex flex-col gap-2.5 px-4 py-3.5">
                <MockRow tick="tick-1">
                  <div className="field">
                    <span>test.user@example.com</span>
                    <span className="mask mask-1" />
                  </div>
                </MockRow>
                <MockRow tick="tick-2">
                  <div className="field">
                    <span>••••••••••</span>
                    <span className="mask mask-2" />
                  </div>
                </MockRow>
                <MockRow tick="tick-3">
                  <div className="flex h-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                    Sign in
                  </div>
                </MockRow>
              </div>
              <span className="stamp">Replay passed · 0 tokens</span>
              <div className="cursor cursor-ai">
                <b className="bg-epic-deep" />
                <span className="bg-epic-deep text-white">AI agent</span>
              </div>
              <div className="cursor cursor-replay">
                <b className="bg-lime" />
                <span className="bg-lime text-on-lime">Replay</span>
              </div>
              <div className="recorded font-mono text-[13px]">
                <p className="mb-1 font-medium text-lime">Recorded steps</p>
                <ol className="flex flex-col gap-2">
                  {RECORDED.map((step, index) => (
                    <li key={step}>
                      {index + 1} · {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Meter({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-21 flex-none text-mist">{label}</span>
      <div className="bar">{children}</div>
      {/* Kept when empty, so every bar is drawn to the same scale. */}
      <span className="w-19 flex-none text-right font-bold">{value}</span>
    </div>
  );
}

function MockRow({ tick, children }: { tick: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_18px] items-center gap-2">
      {children}
      <span className={`tick ${tick}`}>✓</span>
    </div>
  );
}
