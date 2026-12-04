"use client";

import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";

/**
 * The brand motif: two dots + one curve. `curve` morphs it: -1 frown → 0 flat → 1 smile.
 * `draw` animates the stroke in (intro, logo hover).
 */
export function Smile({
  curve,
  className,
  strokeWidth = 9,
  draw,
  dots = true,
  delay = 0,
}: {
  curve?: MotionValue<number>;
  className?: string;
  strokeWidth?: number;
  draw?: boolean;
  dots?: boolean;
  delay?: number;
}) {
  const fallback = useMotionValue(1);
  const c = curve ?? fallback;
  const d = useTransform(c, (t) => `M14 46 Q60 ${46 + 34 * t} 106 46`);
  return (
    <svg viewBox="0 0 120 96" className={className} aria-hidden fill="none">
      {dots && (
        <>
          <motion.circle cx="38" cy="20" r="7" fill="currentColor" initial={draw ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ delay, type: "spring", stiffness: 300, damping: 14 }} />
          <motion.circle cx="82" cy="20" r="7" fill="currentColor" initial={draw ? { scale: 0 } : false} animate={{ scale: 1 }} transition={{ delay: delay + 0.08, type: "spring", stiffness: 300, damping: 14 }} />
        </>
      )}
      <motion.path
        d={d}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={draw ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ delay: delay + 0.15, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

/** Full-width divider that frowns → flattens → smiles as it crosses the viewport. */
export function SmileDivider({ progress, className = "" }: { progress: MotionValue<number>; className?: string }) {
  const d = useTransform(progress, [0, 0.5, 1], [-1, 0, 1]);
  const path = useTransform(d, (t) => `M20 40 Q500 ${40 + 34 * t} 980 40`);
  return (
    <svg viewBox="0 0 1000 80" preserveAspectRatio="none" className={`h-16 w-full ${className}`} aria-hidden fill="none">
      <motion.path d={path} stroke="currentColor" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
