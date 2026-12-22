/**
 * The phone menu is a disclosure (`<details>`), so it opens and closes without this. This
 * adds what people expect of a menu: it closes when a link is chosen, on Escape (focus
 * goes back to the button), on a tap outside, and when the window grows wide enough for
 * the full nav.
 */
export function startMenu(): void {
  const menu = document.querySelector<HTMLDetailsElement>('details[data-menu]');
  if (!menu) return;
  const close = () => {
    menu.open = false;
  };
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    close();
    menu.querySelector('summary')?.focus();
  });
  // A tap outside the menu, or on the dimmed page behind it (the details' own backdrop,
  // so the tap doesn't reach the page).
  document.addEventListener('pointerdown', ({ target }) => {
    if (target === menu || (target instanceof Node && !menu.contains(target))) close();
  });
  menu.addEventListener('click', ({ target }) => {
    if (target instanceof Element && target.closest('a')) close();
  });
  const wide = window.matchMedia('(min-width: 1024px)');
  wide.addEventListener('change', () => {
    if (wide.matches) close();
  });
}
