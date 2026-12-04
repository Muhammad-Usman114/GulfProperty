"use client";

/** Saved/favourite state shared by cards and the detail page (Day 3).
 *  Loads the demo guest account's saved property ids once, then toggles
 *  them through the API with an optimistic update. */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getDemoUserEmail,
  listSavedIds,
  saveProperty,
  unsaveProperty,
} from "@/lib/api";

type SavedContextValue = {
  savedIds: Set<number>;
  ready: boolean;
  isSaved: (propertyId: number) => boolean;
  toggle: (propertyId: number) => void;
};

const SavedContext = createContext<SavedContextValue>({
  savedIds: new Set(),
  ready: false,
  isSaved: () => false,
  toggle: () => {},
});

export function SavedProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const email = getDemoUserEmail();
    listSavedIds(email)
      .then((ids) => setSavedIds(new Set(ids)))
      .catch(() => setSavedIds(new Set()))
      .finally(() => setReady(true));
  }, []);

  const toggle = useCallback((propertyId: number) => {
    const email = getDemoUserEmail();
    setSavedIds((prev) => {
      const next = new Set(prev);
      const wasSaved = next.has(propertyId);
      if (wasSaved) {
        next.delete(propertyId);
      } else {
        next.add(propertyId);
      }
      // Roll back if the API call fails.
      (wasSaved
        ? unsaveProperty(email, propertyId)
        : saveProperty(email, propertyId)
      ).catch(() => {
        setSavedIds((current) => {
          const rolledBack = new Set(current);
          if (wasSaved) rolledBack.add(propertyId);
          else rolledBack.delete(propertyId);
          return rolledBack;
        });
      });
      return next;
    });
  }, []);

  const value = useMemo<SavedContextValue>(
    () => ({
      savedIds,
      ready,
      isSaved: (propertyId: number) => savedIds.has(propertyId),
      toggle,
    }),
    [savedIds, ready, toggle],
  );

  return (
    <SavedContext.Provider value={value}>{children}</SavedContext.Provider>
  );
}

export function useSaved() {
  return useContext(SavedContext);
}
