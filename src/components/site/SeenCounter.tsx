'use client';

import { countSeen } from '@/lib/progress';
import { SECTION_IDS } from './sections';
import { useSeen } from './useSeen';

/** "2 of 6 seen", with a pip per section. It needs the script, so it is `js-only`. */
export function SeenCounter({
  long = false,
  className = '',
}: {
  long?: boolean;
  className?: string;
}) {
  const seen = useSeen();
  const count = countSeen({ seen }, SECTION_IDS);
  return (
    <p className={`js-only items-center gap-2 text-sm whitespace-nowrap text-mist ${className}`}>
      <span aria-hidden="true" className="inline-flex gap-[3px]">
        {SECTION_IDS.map((id) => (
          <span key={id} className="pip" data-on={seen.includes(id) ? '' : undefined} />
        ))}
      </span>
      {count} of {SECTION_IDS.length} {long ? 'sections seen' : 'seen'}
    </p>
  );
}

/** "Seen" beside a section's link in the menu, once the visitor has been there. */
export function SeenMark({ id }: { id: string }) {
  const seen = useSeen();
  if (!seen.includes(id)) return null;
  return <span className="font-sans text-[13px] font-medium text-lime">Seen</span>;
}
