/**
 * A playing card's index: the short value printed in its corners. For an achievement
 * it's the number that leads its value, without an "about" sign: "~90× cheaper" is
 * indexed "90×", ">90% accuracy" stays ">90%".
 */
export function cornerIndex(value: string): string {
  return value.trim().replace(/\s.*$/s, '').replace(/^~/, '');
}
