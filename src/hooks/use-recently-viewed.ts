"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "gsap-lib:recently-viewed";
const EVENT = "gsap-recently-viewed-change";
const MAX = 5;

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX)));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useRecentlyViewed() {
  const [recent, setRecent] = useState<string[]>(() => read());

  useEffect(() => {
    const sync = () => setRecent(read());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const track = useCallback((id: string) => {
    const current = read().filter((x) => x !== id);
    write([id, ...current]);
  }, []);

  const clear = useCallback(() => write([]), []);

  return { recent, track, clear };
}
