/**
 * Placeholders mark content we don't have yet, such as `[ARXIV_URL]`.
 * They are allowed while building, render as plain text (never as a dead link),
 * and block the launch: `npm run check:launch` fails while any remain, except the
 * ones the page hides until they're filled. Every key is in LAUNCH-CHECKLIST.md.
 */

/**
 * Keys the page leaves out until they're filled, so the site went live without them
 * (the owner's call, 2026-12-21): the paper's arXiv link and venue arrive later.
 */
export const HIDDEN_UNTIL_FILLED: ReadonlySet<string> = new Set(['ARXIV_URL', 'PAPER_VENUE']);

const PLACEHOLDER_EXACT = /^\[([A-Z][A-Z0-9_]*)\]$/;
const PLACEHOLDER_ANYWHERE = /\[([A-Z][A-Z0-9_]*)\]/g;

export interface PlaceholderHit {
  key: string;
  path: string;
}

/** True when the whole value is a placeholder, e.g. `"[ARXIV_URL]"`. */
export function isPlaceholder(value: string): boolean {
  return PLACEHOLDER_EXACT.test(value);
}

/** The key inside a placeholder value, e.g. `ARXIV_URL`, or null for real values. */
export function placeholderKey(value: string): string | null {
  return PLACEHOLDER_EXACT.exec(value)?.[1] ?? null;
}

/** Walks any JSON-like value and returns every placeholder with its path. */
export function findPlaceholders(value: unknown, path = '$'): PlaceholderHit[] {
  if (typeof value === 'string') {
    return [...value.matchAll(PLACEHOLDER_ANYWHERE)].map((match) => ({
      key: match[1] ?? '',
      path,
    }));
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findPlaceholders(item, `${path}[${String(index)}]`));
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) => findPlaceholders(item, `${path}.${key}`));
  }
  return [];
}

/** The placeholders that block the launch: every one the page would show. */
export function launchBlockers(hits: readonly PlaceholderHit[]): PlaceholderHit[] {
  return hits.filter((hit) => !HIDDEN_UNTIL_FILLED.has(hit.key));
}
