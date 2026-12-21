/** The page's sections, in order. The seen counter counts these; the menus link to them. */
export const SECTIONS = [
  { id: 'research', label: 'Research' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'work', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'writing', label: 'Writing' },
  { id: 'contact', label: 'Contact' },
] as const;

export const SECTION_IDS: readonly string[] = SECTIONS.map((section) => section.id);

/** The header's nav skips the short sections that sit right under a bigger one. */
export const NAV_SECTIONS = SECTIONS.filter(
  (section) => section.id !== 'achievements' && section.id !== 'skills',
);
