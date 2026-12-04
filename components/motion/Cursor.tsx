"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { useCalm, useFinePointer } from "@/lib/hooks";

/**
 * Desktop-only cursor: a small dot + a lagging ring that swells over interactive elements
 * and can show a label via `data-cursor="View"`. Uses difference blending so it reads on every colour.
 */
export function Cursor() {
  const fine = useFinePointer();
  const calm = useCalm();
  const enabled = fine && !calm;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const [hover, setHover] = useState(false);
  const [label, setLabel] = useState("");
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const sel = "a, button, [data-cursor], input, select, textarea, label";
    const pick = (el: Element | null) => {
      const t = el?.closest<HTMLElement>(sel) ?? null;
      setHover(!!t);
      setLabel(t?.getAttribute("data-cursor") ?? "");
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      pick(e.target as Element);
    };
    // Wheel-scrolling moves content under a still pointer — re-check what is beneath it
    const onScroll = () => pick(document.elementFromPoint(x.get(), y.get()));
    const leave = () => setVisible(false);
    const d = () => setDown(true);
    const u = () => setDown(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", d);
    window.addEventListener("pointerup", u);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", d);
      window.removeEventListener("pointerup", u);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = label ? 88 : hover ? 56 : 30;

  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[120] grid place-items-center rounded-full border"
        style={{ x: rx, y: ry, translateX: "-50%", translateY: "-50%", mixBlendMode: label ? "normal" : "difference", borderColor: label ? "var(--color-accent)" : "var(--color-ivory)" }}
        animate={{
          width: size,
          height: size,
          scale: down ? 0.85 : 1,
          opacity: visible ? 1 : 0,
          backgroundColor: label ? "var(--color-accent)" : "rgba(0,0,0,0)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="tracking-caps text-[10px] font-semibold text-ink"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[121] size-1.5 rounded-full bg-ivory mix-blend-difference"
        style={{ x, y, translateX: "-50%", translateY: "-50%", opacity: visible && !label ? 1 : 0 }}
      />
    </>
  );
}
