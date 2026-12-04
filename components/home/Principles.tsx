"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useCalm } from "@/lib/hooks";
import { copy, principles } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;
const SHAPES = ["999px 999px 32px 32px", "50%", "32px 32px 999px 999px", "999px"];
// Mobile: always top so the copy panel never covers the word. Desktop: the word wanders per step.
const POS = ["md:items-start md:justify-start", "md:items-end md:justify-end md:pb-36", "md:items-start md:justify-end", "md:items-end md:justify-start md:pb-36"];

/** Giant word per principle fills the screen; colour, weight and image mask change as you scroll. */
export function Principles() {
  const { lang } = useLanguage();
  const c = copy[lang];
  const steps = principles(lang);
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [idx, setIdx] = useState(0);
  useMotionValueEvent(p, "change", (v) => setIdx(Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length)))));

  const n = steps.length;
  const stops = [0, ...steps.flatMap((_, i) => [i / n + 0.03, (i + 1) / n - 0.03]).slice(1, -1), 1];
  const bg = useTransform(p, stops, steps.flatMap((s) => [s.color, s.color]));
  const local = useTransform(p, (v) => (v * n) % 1);
  const weight = useTransform(local, [0, 0.45, 1], [200, 700, 700]);

  if (calm) {
    return (
      <section data-bg="#d8cff2" data-fg="#15130f" className="px-5 py-24 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <h2 className="tracking-caps mb-10 text-xs font-semibold text-ink/50">{c.principles.label}</h2>
          <ol className="grid gap-12 md:grid-cols-2">
            {steps.map((s) => (
              <li key={s.word}>
                <p className="font-display text-big font-bold tight">{s.word}</p>
                <p className="mt-4 max-w-md text-lg">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const s = steps[idx];
  const isAr = lang === "ar";

  return (
    <section ref={ref} data-bg="#d8cff2" data-fg="#15130f" className="relative h-[400vh]" aria-labelledby="principles-h">
      <h2 id="principles-h" className="sr-only">{c.principles.label}</h2>
      <ol className="sr-only">
        {steps.map((st) => <li key={st.word}>{st.word}: {st.body}</li>)}
      </ol>
      <motion.div aria-hidden style={{ backgroundColor: bg }} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Image in a per-step mask shape */}
        <div className="absolute inset-0 grid place-items-center">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={s.image}
              className="h-[46svh] w-[60vw] max-w-[380px] overflow-hidden md:h-[58svh] md:w-[28vw]"
              style={{ borderRadius: SHAPES[idx] }}
              initial={{ clipPath: "inset(50% 50% 50% 50%)", rotate: -6 }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", rotate: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <img src={s.image} alt="" className="size-full object-cover" />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Giant word */}
        <div className={`absolute inset-0 flex items-start justify-start p-5 pt-24 md:p-10 md:pt-28 ${POS[idx]}`}>
          <AnimatePresence mode="popLayout">
            <motion.p
              key={s.word}
              className="relative z-10 font-display uppercase leading-[0.9] tight text-[clamp(4rem,19vw,20rem)]"
              style={{ fontWeight: weight }}
            >
              {isAr ? (
                <motion.span className="block" initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: 0.7, ease: EASE }}>
                  {s.word}
                </motion.span>
              ) : (
                [...s.word].map((ch, i) => (
                  <span key={i} className="inline-block overflow-hidden align-bottom">
                    <motion.span
                      className="inline-block"
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      exit={{ y: "-100%" }}
                      transition={{ duration: 0.6, delay: i * 0.035, ease: EASE }}
                    >
                      {ch}
                    </motion.span>
                  </span>
                ))
              )}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Copy panel + progress */}
        <div className="absolute inset-x-5 bottom-6 z-20 flex flex-wrap items-end justify-between gap-6 md:inset-x-10 md:bottom-10">
          <AnimatePresence mode="wait">
            <motion.p
              key={s.body}
              className="max-w-sm rounded-[1.5rem] bg-ivory/80 p-5 text-base leading-relaxed backdrop-blur md:text-lg"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              {s.body}
            </motion.p>
          </AnimatePresence>
          <div className="flex items-center gap-3 text-sm font-semibold tabular-nums" dir="ltr">
            <span>0{idx + 1}</span>
            <span className="relative h-px w-24 bg-ink/25">
              <motion.span className="absolute inset-y-0 left-0 bg-ink" animate={{ width: `${((idx + 1) / n) * 100}%` }} transition={{ duration: 0.5, ease: EASE }} />
            </span>
            <span className="text-ink/50">0{n}</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
