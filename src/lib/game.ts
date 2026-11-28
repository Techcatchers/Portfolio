/** Career Mode's game rules: the visitor's XP and level, earned by reading quests. */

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
