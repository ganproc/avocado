import { useSyncExternalStore } from "react";

/**
 * The identity the app is acting as. Without a backend there is nothing to
 * sign in against, so it is chosen in the header and held in sessionStorage:
 * a reload keeps the identity while the data resets, like all mock state.
 *
 * A person is a user id; a role preview is `role:<roleId>`.
 */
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
