'use client';

import { useEffect } from 'react';

const SW_URL =
  process.env.NODE_ENV === 'production'
    ? '/better-ktu-notes/sw.js'
    : '/sw.js';

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    navigator.serviceWorker
      .register(SW_URL, { updateViaCache: 'none' })
      .catch(() => {
        // Offline support is progressive enhancement; fail silently if blocked.
      });
  }, []);

  return null;
}
