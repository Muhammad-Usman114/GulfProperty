"use client";

/** Saved/favourite state shared by cards and the detail page (Day 3,
 *  Day 6: saves now belong to the logged-in user, via their JWT).
 *  Loads the user's saved property ids once, then toggles them through
 *  the API with an optimistic update. Logged-out visitors are sent to
 *  the login page when they tap a heart. */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { listSavedIds, saveProperty, unsaveProperty } from "@/lib/api";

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
  const { token, ready: authReady } = useAuth();
  const router = useRouter();
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [ready, setReady] = useState(false);

  // Reload the saved ids whenever the login changes (login, logout,
  // or a different account), and clear them when logged out.
  useEffect(() => {
    if (!authReady) return;
    if (!token) {
      setSavedIds(new Set());
      setReady(true);
      return;
    }
    setReady(false);
    listSavedIds(token)
      .then((ids) => setSavedIds(new Set(ids)))
      .catch(() => setSavedIds(new Set()))
      .finally(() => setReady(true));
  }, [token, authReady]);

  const toggle = useCallback(
    (propertyId: number) => {
      if (!token) {
        router.push("/login");
        return;
      }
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
          ? unsaveProperty(token, propertyId)
          : saveProperty(token, propertyId)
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
    },
    [token, router],
  );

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
