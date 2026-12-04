"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

type Mode = "chars" | "words";

/**
 * Masked split-text reveal. For Arabic and other joined scripts, pass mode="words" — splitting letters breaks glyph joining.
 * `play` overrides in-view triggering (used by the hero choreography).
 */
export function SplitText({
  text,
  mode = "chars",
  className,
  wordClassName,
  delay = 0,
  stagger,
  play,
  as: Tag = "span",
  from = "105%",
  duration = 0.9,
  id,
}: {
  text: string;
  mode?: Mode;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  play?: boolean;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  from?: string;
  duration?: number;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const active = play ?? inView;
  const effective: Mode = mode;
  const step = stagger ?? (effective === "chars" ? 0.028 : 0.07);
  const words = text.split(" ");
  let i = 0;

  const MotionTag = motion[Tag];

  return (
    <MotionTag ref={ref as never} id={id} className={className} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden className={`inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom ${wordClassName ?? ""}`}>
          {effective === "chars" ? (
            [...word].map((ch, ci) => {
              const d = delay + i++ * step;
              return (
                <motion.span
                  key={ci}
                  className="inline-block will-change-transform"
                  initial={{ y: from }}
                  animate={active ? { y: "0%" } : { y: from }}
                  transition={{ delay: d, duration, ease: [0.16, 1, 0.3, 1] }}
                >
                  {ch}
                </motion.span>
              );
            })
          ) : (
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: from }}
              animate={active ? { y: "0%" } : { y: from }}
              transition={{ delay: delay + i++ * step, duration, ease: [0.16, 1, 0.3, 1] }}
            >
              {word}
            </motion.span>
          )}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </MotionTag>
  );
}
