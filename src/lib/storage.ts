"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Map<string, Set<() => void>>();

function emit(key: string) {
  listeners.get(key)?.forEach((callback) => callback());
}

function subscribe(key: string, callback: () => void) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  const set = listeners.get(key)!;
  set.add(callback);
  return () => set.delete(callback);
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const getSnapshot = useCallback(() => window.localStorage.getItem(key), [key]);
  const getServerSnapshot = useCallback(() => null, []);

  const raw = useSyncExternalStore(
    (callback) => subscribe(key, callback),
    getSnapshot,
    getServerSnapshot
  );

  const value: T = raw === null ? initialValue : (JSON.parse(raw) as T);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const currentRaw = window.localStorage.getItem(key);
      const currentValue: T = currentRaw === null ? initialValue : (JSON.parse(currentRaw) as T);
      const next =
        typeof updater === "function" ? (updater as (prev: T) => T)(currentValue) : updater;
      window.localStorage.setItem(key, JSON.stringify(next));
      emit(key);
    },
    [key, initialValue]
  );

  return [value, setValue] as const;
}
