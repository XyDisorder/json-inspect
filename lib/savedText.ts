import { useSyncExternalStore } from "react";

export type SavedText = {
  /** null means nothing was saved; "" means the user emptied the field during this visit. */
  read: () => string | null;
  write: (text: string) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * Text kept in localStorage. The current page works from memory, so another tab cannot replace
 * what is being typed, and blocked or full storage only means the text is not saved.
 */
export const createSavedText = (storageKey: string): SavedText => {
  const listeners = new Set<() => void>();
  let current: string | null | undefined;

  const load = (): string | null => {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  };

  return {
    read: () => {
      if (current === undefined) current = load();
      return current;
    },
    write: (text) => {
      current = text;
      try {
        if (text) {
          localStorage.setItem(storageKey, text);
        } else {
          localStorage.removeItem(storageKey);
        }
      } catch {
        // Storage blocked or full: the text stays usable for this visit.
      }
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        // The tool was left: read storage again next time.
        if (listeners.size === 0) current = undefined;
      };
    },
  };
};

// Renaming a key loses what users have saved.
export const savedInspectorText = createSavedText("fieldlens-inspector-json");
export const savedLeftText = createSavedText("fieldlens-compare-left-json");
export const savedRightText = createSavedText("fieldlens-compare-right-json");
export const savedTheme = createSavedText("theme");

/** Returns null while the server-rendered page is taking over, then the saved text. */
export const useSavedText = ({ subscribe, read }: SavedText): string | null =>
  useSyncExternalStore(subscribe, read, () => null);
