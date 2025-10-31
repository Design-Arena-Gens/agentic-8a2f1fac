'use client';

import { Dispatch, SetStateAction, useEffect, useState } from "react";

type UsePersistentStateReturn<T> = [T, Dispatch<SetStateAction<T>>];

const isBrowser = typeof window !== "undefined";

export function usePersistentState<T>(key: string, defaultValue: T): UsePersistentStateReturn<T> {
  const [state, setState] = useState<T>(() => {
    if (!isBrowser) return defaultValue;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return defaultValue;
      return JSON.parse(raw) as T;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    if (!isBrowser) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // ignore write errors (private mode, quota, etc.)
    }
  }, [key, state]);

  return [state, setState];
}
