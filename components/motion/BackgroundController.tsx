"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Sections declare `data-bg` / `data-fg`. Whichever one crosses the viewport centre
 * paints the whole page — so colour flows between sections instead of hard-cutting.
 * Re-runs per route so inner pages (no data-bg) always reset to the default cream/ink.
 */
export function BackgroundController() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    root.style.removeProperty("--page-bg");
    root.style.removeProperty("--page-fg");
    root.dataset.tone = "light";

    const apply = (el: Element) => {
      const bg = el.getAttribute("data-bg");
      const fg = el.getAttribute("data-fg");
      if (bg) root.style.setProperty("--page-bg", bg);
      if (fg) root.style.setProperty("--page-fg", fg);
      root.dataset.tone = el.getAttribute("data-tone") ?? "light";
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) apply(e.target);
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        const el = m.target as HTMLElement;
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) apply(el);
      }
    });

    // Wait a frame so the new route's sections are in the DOM
    const id = requestAnimationFrame(() => {
      document.querySelectorAll("[data-bg]").forEach((el) => {
        io.observe(el);
        mo.observe(el, { attributes: true, attributeFilter: ["data-bg", "data-fg"] });
      });
    });
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);
  return null;
}
