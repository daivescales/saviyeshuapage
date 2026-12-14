"use client";

import { useCallback, useEffect, useState } from "react";

// Progress + worksheet answers live in localStorage for now.
// When you wire up accounts (Whop login / Supabase), swap these two hooks
// for API calls — every component only talks to these hooks.

const EVENT = "savi-store";
const PROGRESS_KEY = "savi:progress:v1";

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — progress just won't persist */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

/** Persisted value shared across every component using the same key. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setValue(safeRead(key, initial));
    sync();
    setReady(true);
    const onCustom = (e: Event) => {
      if ((e as CustomEvent).detail === key) sync();
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) sync();
    };
    window.addEventListener(EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = safeRead(key, initial);
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      safeWrite(key, resolved);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, set, ready] as const;
}

export function useProgress(courseSlug: string) {
  const [all, setAll, ready] = useStored<Record<string, string[]>>(PROGRESS_KEY, {});
  const done = all[courseSlug] ?? [];

  const setComplete = useCallback(
    (lessonId: string, complete = true) =>
      setAll((prev) => {
        const list = new Set(prev[courseSlug] ?? []);
        if (complete) list.add(lessonId);
        else list.delete(lessonId);
        return { ...prev, [courseSlug]: Array.from(list) };
      }),
    [courseSlug, setAll],
  );

  return { done, ready, isDone: (id: string) => done.includes(id), setComplete };
}

export const worksheetKey = (worksheetId: string, promptId: string) => `savi:ws:${worksheetId}.${promptId}`;
