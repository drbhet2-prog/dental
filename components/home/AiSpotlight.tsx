"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Smile } from "@/components/brand/Smile";
import { useCalm } from "@/lib/hooks";
import { copy, openAiChat } from "@/content/site";

const ORBIT = [
  { pos: "top-[6%] start-[2%] md:start-[6%]", speed: 140, rot: -6, tone: "bg-ivory" },
  { pos: "top-[30%] end-[0%] md:end-[4%]", speed: -90, rot: 4, tone: "bg-ink text-ivory" },
  { pos: "bottom-[24%] start-[0%] md:start-[2%]", speed: 110, rot: 3, tone: "bg-accent" },
  { pos: "bottom-[4%] end-[6%] md:end-[12%]", speed: -150, rot: -4, tone: "bg-ivory" },
];

function Bubble({ p, i, text }: { p: MotionValue<number>; i: number; text: string }) {
  const calm = useCalm();
  const o = ORBIT[i];
  const y = useTransform(p, [0, 1], [o.speed, -o.speed]);
  const rotate = useTransform(p, [0, 1], [o.rot * 2, -o.rot]);
  return (
    <motion.p
      style={calm ? undefined : { y, rotate }}
      className={`absolute ${o.pos} max-w-[62%] rounded-[1.4rem] px-4 py-3 text-sm font-medium shadow-[0_18px_40px_-18px_rgba(21,19,15,0.35)] md:max-w-[15rem] md:text-base ${o.tone}`}
    >
      {text}
    </motion.p>
  );
}

/** The AI receptionist: a phone floats while real conversation snippets orbit it with parallax. */
export function AiSpotlight() {
  const { lang } = useLanguage();
  const a = copy[lang].ai;
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const phoneY = useTransform(p, [0, 1], [80, -80]);
  const phoneR = useTransform(p, [0, 1], [-8, 6]);
  const ringScale = useTransform(p, [0, 0.5, 1], [0.6, 1.1, 1.4]);
  const ringRotate = useTransform(p, [0, 1], [0, 180]);

  return (
    <section ref={ref} data-bg="#f6e7a1" data-fg="#15130f" className="relative overflow-hidden px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1600px] items-center gap-16 lg:grid-cols-2">
        <div className="relative z-10 space-y-8">
          <p className="tracking-caps text-xs font-semibold text-ink/55">{a.label}</p>
          <h2 className="font-display font-semibold tight text-big">
            <span className="block">{a.title[0]}</span>
            <span className="block text-transparent [-webkit-text-stroke:2px_var(--color-ink)] md:[-webkit-text-stroke:3px_var(--color-ink)]">{a.title[1]}</span>
          </h2>
          <p className="max-w-lg text-lg leading-relaxed text-ink/75 md:text-xl">{a.body}</p>
          <MagneticButton onClick={openAiChat} variant="ink" size="lg">{a.cta}</MagneticButton>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[620px]">
          <motion.div
            aria-hidden
            className="absolute inset-[8%] rounded-full border-2 border-dashed border-ink/25"
            style={calm ? undefined : { scale: ringScale, rotate: ringRotate }}
          />
          <motion.div
            aria-hidden
            className="absolute left-1/2 top-1/2 h-[68%] w-[38%] -translate-x-1/2 -translate-y-1/2"
            style={calm ? undefined : { y: phoneY, rotate: phoneR }}
          >
            <div className="flex size-full flex-col rounded-[2.4rem] border-[6px] border-ink bg-ivory p-3 shadow-2xl">
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink/20" />
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-accent"><Smile className="w-8" strokeWidth={12} /></span>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-ink/50">24/7</span>
              </div>
              <div className="h-8 rounded-full bg-ink/8" />
            </div>
          </motion.div>
          <div aria-hidden>
            {a.bubbles.map((b, i) => <Bubble key={b} p={p} i={i} text={b} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
