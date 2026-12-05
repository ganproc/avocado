import { useSyncExternalStore } from "react";

// Held in sessionStorage so a reload keeps the identity while the mock data resets.
const KEY = "avocado.acting";
export const DEFAULT_ACTING = "u-hana";

let current = read();
const listeners = new Set<() => void>();

function read(): string {
  try {
    return window.sessionStorage.getItem(KEY) ?? DEFAULT_ACTING;
  } catch {
    return DEFAULT_ACTING;
  }
}

export function getActing(): string {
  return current;
}

export function setActing(id: string): void {
  current = id;
  try {
    window.sessionStorage.setItem(KEY, id);
  } catch {
    // A blocked storage must not break the switch.
  }
  listeners.forEach((listener) => listener());
}

export function useActing(): string {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getActing,
    () => DEFAULT_ACTING,
  );
}
