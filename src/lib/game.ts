/** Career Mode's game rules: visitor XP, levels and the skins that reading quests unlocks. */

export const SKINS = [
  { id: 'amber', name: 'Amber', color: '#f6b73c', need: 1 },
  { id: 'mint', name: 'Mint', color: '#5ee0c1', need: 3 },
  { id: 'coral', name: 'Coral', color: '#ff8a5b', need: 5 },
  { id: 'ice', name: 'Ice', color: '#8fb4ff', need: 7 },
] as const;

export type SkinId = (typeof SKINS)[number]['id'];

export function isSkinId(value: unknown): value is SkinId {
  return SKINS.some((skin) => skin.id === value);
}

export function skinColor(id: SkinId): string {
  return SKINS.find((skin) => skin.id === id)?.color ?? SKINS[0].color;
}

/** Quests read to earn the Explorer achievement. */
export const EXPLORER_AT = 3;

const BASE_XP = 40;
const XP_PER_QUEST = 30;
const EXPLORER_BONUS = 50;
const LEVELS = [0, 100, 200, 400] as const;

export function xpFor(questsRead: number): number {
  return BASE_XP + questsRead * XP_PER_QUEST + (questsRead >= EXPLORER_AT ? EXPLORER_BONUS : 0);
}

export interface VisitorLevel {
  level: number;
  /** 0 to 100, through the current level. */
  percent: number;
}

export function levelFor(xp: number): VisitorLevel {
  let index = 0;
  LEVELS.forEach((floor, i) => {
    if (xp >= floor) index = i;
  });
  const floor = LEVELS[index] ?? 0;
  const ceiling = LEVELS[index + 1];
  if (ceiling === undefined) return { level: index + 1, percent: 100 };
  return { level: index + 1, percent: Math.round(((xp - floor) / (ceiling - floor)) * 100) };
}

/** The next skin still locked, for the "Mint at 3 quests" hint, or null when all are unlocked. */
export function nextLockedSkin(questsRead: number) {
  return SKINS.find((skin) => questsRead < skin.need) ?? null;
}
