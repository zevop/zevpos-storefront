'use client';

import { useSyncExternalStore } from 'react';

/*
 * The time, to the minute, read in the browser. Pages are cached, so whether
 * a branch is open can't be decided when the page is made: it's worked out
 * on the visitor's phone and kept current while they look.
 */

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (!timer) timer = setInterval(() => listeners.forEach((l) => l()), 20_000);
  const wake = () => document.visibilityState === 'visible' && onChange();
  document.addEventListener('visibilitychange', wake);
  return () => {
    listeners.delete(onChange);
    document.removeEventListener('visibilitychange', wake);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const minute = () => Math.floor(Date.now() / 60_000) * 60_000;

/** Null while the page is being made on the server, then the time. */
export function useNow(): Date | null {
  const at = useSyncExternalStore(subscribe, minute, () => null);
  return at === null ? null : new Date(at);
}
