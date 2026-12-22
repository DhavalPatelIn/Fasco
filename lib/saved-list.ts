"use client";

import { useSyncExternalStore } from "react";

export type SavedListName = "wishlist" | "compare";
export const LIST_LIMIT: Record<SavedListName, number> = { wishlist: 48, compare: 4 };

const EVENT = "saved-list";
const EMPTY = "[]";

const raw = (name: SavedListName) => {
  try {
    return localStorage.getItem(name) ?? EMPTY;
  } catch {
    return EMPTY; // Storage can be blocked in private windows.
  }
};

const parse = (value: string): number[] => {
  try {
    const list = JSON.parse(value);
    return Array.isArray(list) ? list.filter(Number.isSafeInteger) : [];
  } catch {
    return [];
  }
};

function subscribe(listener: () => void) {
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

/** Product IDs saved in this browser. */
export function useSavedList(name: SavedListName) {
  const value = useSyncExternalStore(subscribe, () => raw(name), () => EMPTY);
  const ids = parse(value);

  return {
    ids,
    has: (id: number) => ids.includes(id),
    /** Returns false when the list is full. */
    toggle(id: number) {
      const next = ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
      if (next.length > LIST_LIMIT[name]) return false;
      try {
        localStorage.setItem(name, JSON.stringify(next));
      } catch {
        return false;
      }
      window.dispatchEvent(new Event(EVENT));
      return true;
    },
  };
}
