import { SECTION_IDS } from '@/components/site/sections';
import { countSeen, markSeen, progressStore } from '@/lib/progress';
import { countsAsSeen, SEEN_THRESHOLDS } from '@/lib/seen';

/** Shows which sections this visitor has seen: the count, its pips and the menu's marks. */
function show(): void {
  const progress = progressStore.getSnapshot();
  const count = String(countSeen(progress, SECTION_IDS));
  for (const text of document.querySelectorAll('[data-seen-count]')) {
    text.textContent = text.textContent.replace(/^\d+/, count);
  }
  for (const pip of document.querySelectorAll<HTMLElement>('[data-seen-pip]')) {
    pip.toggleAttribute('data-on', progress.seen.includes(pip.dataset.seenPip ?? ''));
  }
  for (const mark of document.querySelectorAll<HTMLElement>('[data-seen-mark]')) {
    mark.hidden = !progress.seen.includes(mark.dataset.seenMark ?? '');
  }
}

/** Marks each section seen once enough of it has been on screen, and keeps the count. */
export function startSeen(): void {
  show();
  progressStore.subscribe(show);
  if (typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const seen = countsAsSeen({
          ratio: entry.intersectionRatio,
          visibleHeight: entry.intersectionRect.height,
          viewportHeight: window.innerHeight,
        });
        if (!seen) continue;
        progressStore.update((progress) => markSeen(progress, entry.target.id));
        observer.unobserve(entry.target);
      }
    },
    { threshold: [...SEEN_THRESHOLDS] },
  );
  for (const id of SECTION_IDS) {
    const section = document.getElementById(id);
    if (section && !progressStore.getSnapshot().seen.includes(id)) observer.observe(section);
  }
}
