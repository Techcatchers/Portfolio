import type { ReactNode } from 'react';

/**
 * The phone menu: a disclosure (`<details>`), so it opens and closes without the
 * script too. `src/client/menu.ts` closes it when a link is chosen, on Escape and on a
 * tap outside.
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
  return (
    <details data-menu className="menu lg:hidden">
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
