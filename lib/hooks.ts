"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";

export const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function useMediaQuery(query: string, initial = false) {
  const [matches, setMatches] = useState(initial);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** Desktop with a precise pointer (mouse / trackpad) */
export const useFinePointer = () => useMediaQuery("(hover: hover) and (pointer: fine)");
export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)");

/**
 * Reduced motion that is `false` during SSR AND during hydration, then resolves on the client.
 * (framer-motion's useReducedMotion reads matchMedia synchronously on the first client render, which
 * caused React hydration error #418 whenever a component rendered a different tree for calm users.)
 */
const RM = "(prefers-reduced-motion: reduce)";
const subscribeRM = (cb: () => void) => {
  const m = window.matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
export function useCalm() {
  return useSyncExternalStore(subscribeRM, () => window.matchMedia(RM).matches, () => false);
}
