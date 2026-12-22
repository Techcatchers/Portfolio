import { SECTION_IDS } from './sections';

/**
 * "2 of 6 seen", with a pip per section, kept up to date by `src/client/seen.ts`. It
 * needs the script, so it is `js-only`.
 */
export function SeenCounter({
  long = false,
  className = '',
}: {
  long?: boolean;
  className?: string;
}) {
  return (
    <p className={`js-only items-center gap-2 text-sm whitespace-nowrap text-mist ${className}`}>
      <span aria-hidden="true" className="inline-flex gap-[3px]">
        {SECTION_IDS.map((id) => (
          <span key={id} className="pip" data-seen-pip={id} suppressHydrationWarning />
        ))}
      </span>
      <span data-seen-count suppressHydrationWarning>
        {`0 of ${String(SECTION_IDS.length)} ${long ? 'sections seen' : 'seen'}`}
      </span>
    </p>
  );
}

/** "Seen" beside a section's link in the menu, shown once the visitor has been there. */
export function SeenMark({ id }: { id: string }) {
  return (
    <span
      hidden
      data-seen-mark={id}
      suppressHydrationWarning
      className="font-sans text-[13px] font-medium text-lime"
    >
      Seen
    </span>
  );
}
