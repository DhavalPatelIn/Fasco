"use client";

import { useSyncExternalStore } from "react";

let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => {
    now = Date.now();
    listeners.forEach((run) => run());
  }, 1000);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
      now = 0;
    }
  };
}

/** The current time, updated each second. Null while server rendering, because pages are prerendered. */
export function useNow(): number | null {
  return useSyncExternalStore(subscribe, () => (now ||= Date.now()), () => null);
}
