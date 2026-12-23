/**
 * Links that leave the site open in a new tab, so the portfolio stays open behind a repo
 * or a video (the owner's call, 2026-12-23). `aria-describedby` points at one hidden note
 * in the layout, so a screen reader says so while each link keeps its own name. `noopener`
 * keeps the new page away from this one; the referrer still goes, so the other site can
 * tell where a visit came from.
 */
export const NEW_TAB_NOTE_ID = 'new-tab-note';

export const NEW_TAB = {
  target: '_blank',
  rel: 'noopener',
  'aria-describedby': NEW_TAB_NOTE_ID,
} as const;

/** True for a link to another site, not a section here or an email address. */
export function isOutside(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
