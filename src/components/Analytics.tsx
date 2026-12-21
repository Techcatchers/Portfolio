'use client';

import { useEffect } from 'react';
import { addBeacon } from '@/lib/analytics';

/** Counts visits with Cloudflare Web Analytics, on the live site only. Renders nothing. */
export function Analytics() {
  useEffect(() => {
    const script = addBeacon(document, window.location.hostname);
    return () => {
      script?.remove();
    };
  }, []);
  return null;
}
