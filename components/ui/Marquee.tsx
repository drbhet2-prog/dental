"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from "framer-motion";
import { useRef } from "react";
import { useCalm } from "@/lib/hooks";

/** One infinitely looping row; scroll velocity speeds it up and scroll direction flips it. */
export function MarqueeRow({
  items,
  base = -4,
  className = "",
  outline,
  separator = "✦",
}: {
  items: string[];
  /** % of row width per second; sign sets the resting direction */
  base?: number;
  className?: string;
  outline?: boolean;
  separator?: React.ReactNode;
}) {
  const calm = useCalm();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const dir = useRef(1);
  const tx = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (calm) return;
    const f = factor.get();
    if (f < -0.05) dir.current = -1;
    else if (f > 0.05) dir.current = 1;
    let move = dir.current * base * (delta / 1000);
    move += dir.current * move * Math.abs(f);
    x.set(x.get() + move);
  });

  const seq = [...items, ...items];
  return (
    <div className="flex overflow-hidden whitespace-nowrap" dir="ltr">
      <motion.div className={`flex shrink-0 ${className}`} style={{ x: tx }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {seq.map((w, i) => (
              <span key={i} className="flex items-center" aria-hidden={i >= items.length || undefined}>
                <span className={outline ? "text-transparent [-webkit-text-stroke:1.5px_currentColor]" : ""}>{w}</span>
                <span className="mx-[0.35em] inline-block text-accent" aria-hidden>
                  {separator}
                </span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** Oversized, slightly rotated double band that straddles two sections. */
export function Marquee({ items }: { items: string[] }) {
  return (
    <section aria-label={items.join(", ")} className="relative z-10 -mx-[4vw] -rotate-2 bg-ink py-5 text-ivory md:py-8">
      <div className="font-display text-[14vw] font-extrabold uppercase leading-[1] tight md:text-[9vw]">
        <MarqueeRow items={items} base={-4} />
      </div>
      <div className="mt-1 font-display text-[7vw] font-bold uppercase leading-none tight text-ivory/80 md:text-[4.5vw]">
        <MarqueeRow items={[...items].reverse()} base={6} outline />
      </div>
    </section>
  );
}
