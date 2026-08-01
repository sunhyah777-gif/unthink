import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

const cache = new Map<string, unknown>();
const loaded = new Set<string>();
const listeners = new Map<string, Set<() => void>>();

function emit(key: string) {
  listeners.get(key)?.forEach((callback) => callback());
}

async function ensureLoaded<T>(key: string, initialValue: T) {
  if (loaded.has(key)) return;
  loaded.add(key);
  try {
    const raw = await AsyncStorage.getItem(key);
    cache.set(key, raw ? (JSON.parse(raw) as T) : initialValue);
  } catch {
    cache.set(key, initialValue);
  }
  emit(key);
}

export function useAsyncStorage<T>(key: string, initialValue: T) {
  const [, forceRender] = useState(0);

  useEffect(() => {
    ensureLoaded(key, initialValue);
    const callback = () => forceRender((n) => n + 1);
    if (!listeners.has(key)) listeners.set(key, new Set());
    const set = listeners.get(key)!;
    set.add(callback);
    return () => {
      set.delete(callback);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const value = (cache.has(key) ? cache.get(key) : initialValue) as T;

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = (cache.has(key) ? cache.get(key) : initialValue) as T;
      const next = typeof updater === "function" ? (updater as (prev: T) => T)(current) : updater;
      cache.set(key, next);
      AsyncStorage.setItem(key, JSON.stringify(next));
      emit(key);
    },
    [key, initialValue]
  );

  return [value, setValue] as const;
}
