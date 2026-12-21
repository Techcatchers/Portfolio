'use client';

import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

/**
 * The phone menu: a disclosure (`<details>`), so it opens and closes without the
 * script too. The script adds what people expect of a menu: it closes when a link is
 * chosen, on Escape (focus goes back to the button), on a tap outside, and when the
 * window grows wide enough for the full nav.
 */
export function Menu({
  openIcon,
  closeIcon,
  children,
}: {
  openIcon: ReactNode;
  closeIcon: ReactNode;
  children: ReactNode;
}) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = menu.current;
    if (!details) return;
    const close = (focusButton = false) => {
      if (!details.open) return;
      details.open = false;
      if (focusButton) details.querySelector('summary')?.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    // A tap outside the menu, or on the dimmed page behind it (the details' own
    // backdrop, so the tap doesn't reach the page).
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (target === details || (target instanceof Node && !details.contains(target))) close();
    };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a')) close();
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => {
      if (wide.matches) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    details.addEventListener('click', onClick);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      details.removeEventListener('click', onClick);
      wide.removeEventListener('change', onWide);
    };
  }, []);

  return (
    <details ref={menu} className="menu lg:hidden">
      <summary className="icon-btn icon-btn-solid">
        <span className="when-closed">
          {openIcon}
          <span className="sr-only">Open menu</span>
        </span>
        <span className="when-open">
          {closeIcon}
          <span className="sr-only">Close menu</span>
        </span>
      </summary>
      <div className="menu-sheet">{children}</div>
    </details>
  );
}
