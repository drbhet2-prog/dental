"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useCalm } from "@/lib/hooks";
import { copy } from "@/content/site";

type T = (typeof copy)["ar"]["transformation"];

/** Accessible slider: a real range input sits invisibly on top, so keyboard + screen readers work. */
function BeforeAfter({ t }: { t: T }) {
  const [v, setV] = useState(50);
  // The "before" is the same placeholder photo, toned down — never a fabricated patient photo.
  return (
    <div dir="ltr" className="relative aspect-square w-full select-none overflow-hidden rounded-[2rem] md:aspect-[5/4]">
      <img src="/images/smile.jpg" alt={t.alt.after} className="absolute inset-0 size-full object-cover object-[8%_50%]" />
      <img
        src="/images/smile.jpg"
        alt={t.alt.before}
        className="absolute inset-0 size-full object-cover object-[8%_50%] [filter:sepia(.45)_saturate(.75)_brightness(.9)_contrast(.95)]"
        style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}
      />
      <span className="absolute left-4 top-4 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-ivory">{t.before}</span>
      <span className="absolute right-4 top-4 rounded-full bg-ivory/85 px-3 py-1 text-xs font-semibold text-ink">{t.after}</span>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-ivory" style={{ left: `${v}%` }}>
        <span className="absolute top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-lg font-bold text-ink shadow-lg">↔</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={v}
        onChange={(e) => setV(+e.target.value)}
        aria-label={t.compare}
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

function Panel({ t }: { t: T }) {
  return (
    <div className="mx-auto grid w-full max-w-[1500px] items-end gap-8 lg:grid-cols-[1fr_2fr]">
      <div className="space-y-5">
        <h2 className="font-display font-semibold tight text-large md:text-big">{t.title}</h2>
        <p className="max-w-sm text-lg leading-relaxed text-ink/75">{t.body}</p>
        <p className="text-xs text-ink/55">{t.disclaimer}</p>
      </div>
      <BeforeAfter t={t} />
    </div>
  );
}

/** A small rounded window grows to full-bleed while the kicker splits apart, then the slider appears. */
export function Transformation() {
  const { lang, dir } = useLanguage();
  const t = copy[lang].transformation;
  const sign = dir === "rtl" ? -1 : 1;
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const inset = useTransform(p, [0, 0.5], [28, 0]);
  const side = useTransform(p, [0, 0.5], [36, 0]);
  const radius = useTransform(p, [0, 0.5], [400, 0]);
  const clipPath = useTransform([inset, side, radius], ([i, s, r]) => `inset(${i}% ${s}% ${i}% ${s}% round ${r}px)`);
  const mediaScale = useTransform(p, [0, 0.6], [1.35, 1]);
  const mediaO = useTransform(p, [0.5, 0.62], [1, 0]);
  const leftX = useTransform(p, [0, 0.42], ["0vw", `${-50 * sign}vw`]);
  const rightX = useTransform(p, [0, 0.42], ["0vw", `${50 * sign}vw`]);
  const textO = useTransform(p, [0.12, 0.42], [1, 0]);
  const uiO = useTransform(p, [0.58, 0.72], [0, 1]);
  const uiY = useTransform(p, [0.58, 0.72], [40, 0]);
  const uiPointer = useTransform(uiO, (o) => (o > 0.6 ? "auto" : "none"));

  if (calm) {
    return (
      <section data-bg="#f4c7b3" data-fg="#15130f" className="px-5 py-24 md:px-10 md:py-36">
        <Panel t={t} />
      </section>
    );
  }

  return (
    <section ref={ref} data-bg="#f4c7b3" data-fg="#15130f" className="relative h-[300vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.p aria-hidden style={{ x: leftX, opacity: textO }} className="absolute inset-x-5 top-[12%] z-10 text-start font-display text-[11vw] font-semibold tight md:inset-x-10 md:text-[7vw]">
          {t.left}
        </motion.p>
        <motion.p aria-hidden style={{ x: rightX, opacity: textO }} className="absolute inset-x-5 bottom-[10%] z-10 text-end font-display text-[11vw] font-light tight md:inset-x-10 md:text-[7vw]">
          {t.right}
        </motion.p>
        <motion.div className="absolute inset-0 bg-c2" style={{ clipPath }}>
          <motion.img src="/images/smile.jpg" alt="" className="absolute inset-0 size-full object-cover" style={{ scale: mediaScale, opacity: mediaO }} />
          <motion.div style={{ opacity: uiO, y: uiY, pointerEvents: uiPointer }} className="absolute inset-0 flex items-center px-5 pt-20 md:px-10">
            <Panel t={t} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
