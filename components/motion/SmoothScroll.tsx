"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCalm } from "@/lib/hooks";

gsap.registerPlugin(ScrollTrigger);

type ScrollApi = {
  scrollTo: (target: string | number | HTMLElement) => void;
  stop: () => void;
  start: () => void;
};

const Ctx = createContext<ScrollApi>({ scrollTo: () => {}, stop: () => {}, start: () => {} });
export const useSmoothScroll = () => useContext(Ctx);

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const calm = useCalm();
  const lenisRef = useRef<Lenis | null>(null);
  const [api] = useState<ScrollApi>(() => ({
    scrollTo: (target) => {
      const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
      if (lenisRef.current && el !== null) {
        lenisRef.current.scrollTo(el as HTMLElement | number, { offset: 0, duration: 1.4 });
      } else if (typeof el === "number") {
        window.scrollTo({ top: el });
      } else {
        el?.scrollIntoView();
      }
      if (el instanceof HTMLElement) {
        el.setAttribute("tabindex", el.getAttribute("tabindex") ?? "-1");
        el.focus({ preventScroll: true });
      }
    },
    stop: () => {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = "hidden";
    },
    start: () => {
      lenisRef.current?.start();
      document.documentElement.style.overflow = "";
    },
  }));

  useEffect(() => {
    if (calm) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("load", refresh);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [calm]);

  // Intercept in-page anchor links for smooth scrolling + focus management
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href")!;
      if (hash === "#") return;
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      e.preventDefault();
      api.scrollTo(el);
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [api]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
