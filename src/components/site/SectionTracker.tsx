'use client';

import { useEffect } from 'react';
import { markSeen, progressStore } from '@/lib/progress';
import { countsAsSeen, SEEN_THRESHOLDS } from '@/lib/seen';
import { SECTION_IDS } from './sections';

/** Marks each section seen once enough of it has been on screen. Renders nothing. */
export function SectionTracker() {
  useEffect(() => {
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
    return () => {
      observer.disconnect();
    };
  }, []);
  return null;
}
