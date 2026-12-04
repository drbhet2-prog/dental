"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SplitText } from "@/components/ui/SplitText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { MarqueeRow } from "@/components/ui/Marquee";
import { Smile } from "@/components/brand/Smile";
import { useCalm, useFinePointer } from "@/lib/hooks";
import { copy, mapsUrl, shared } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ───────────── Reviews: one quote at a time ───────────── */
export function Reviews() {
  const { lang, dir } = useLanguage();
  const r = copy[lang].reviews;
  const calm = useCalm();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = r.items.length;

  useEffect(() => {
    if (calm || paused) return;
    const t = setInterval(() => setI((k) => (k + 1) % n), 7000);
    return () => clearInterval(t);
  }, [calm, paused, n]);

  const q = r.items[i];
  const Prev = dir === "rtl" ? ArrowRight : ArrowLeft;
  const Next = dir === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section data-bg="#cfe3d2" data-fg="#15130f" className="relative px-5 py-28 md:px-10 md:py-40" aria-labelledby="reviews-h">
      <div className="mx-auto max-w-[1400px]">
        <h2 id="reviews-h" className="tracking-caps mb-10 text-xs font-semibold text-ink/55">{r.label}</h2>
        <figure
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="relative"
        >
          <span aria-hidden className="absolute -top-16 start-0 font-display text-[10rem] leading-none text-ink/15 md:-top-24 md:text-[16rem]">“</span>
          <div aria-live="polite" className="min-h-[14rem] md:min-h-[18rem]">
            <AnimatePresence mode="wait">
              <motion.blockquote key={i} initial={{ opacity: 1 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
                <SplitText text={q.quote} mode="words" play className="relative font-display text-large font-medium leading-[1.15] md:text-[clamp(2.2rem,4.4vw,4.6rem)]" stagger={0.03} />
                <figcaption className="mt-8 text-base">
                  <span className="font-semibold">{q.name}</span> <span className="text-ink/55">— {q.detail}</span>
                </figcaption>
              </motion.blockquote>
            </AnimatePresence>
          </div>
        </figure>
        <div className="mt-12 flex items-center gap-4">
          <button onClick={() => setI((i - 1 + n) % n)} aria-label={r.prev} className="grid size-14 place-items-center rounded-full border border-ink/25 transition-colors hover:bg-ink hover:text-ivory">
            <Prev className="size-5" />
          </button>
          <span className="tabular-nums text-sm font-semibold" dir="ltr">0{i + 1} / 0{n}</span>
          <button onClick={() => setI((i + 1) % n)} aria-label={r.next} className="grid size-14 place-items-center rounded-full border border-ink/25 transition-colors hover:bg-ink hover:text-ivory">
            <Next className="size-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ───────────── FAQ: numbered accordion ───────────── */
export function Faq() {
  const { lang } = useLanguage();
  const f = copy[lang].faq;
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" data-bg="#f2ebdf" data-fg="#15130f" className="px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1600px] gap-12 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="tracking-caps mb-6 text-xs font-semibold text-ink/50">{f.label}</p>
          <SplitText as="h2" text={f.title} mode="words" className="font-display font-semibold tight text-big lg:sticky lg:top-32" />
        </div>
        <ul className="border-b border-ink/15">
          {f.items.map((item, i) => (
            <li key={item.q} className="border-t border-ink/15">
              <h3>
                <button
                  id={`q${i}`}
                  aria-expanded={open === i}
                  aria-controls={`a${i}`}
                  onClick={() => setOpen(open === i ? null : i)}
                  className="grid w-full grid-cols-[3rem_1fr_auto] items-center gap-4 py-7 text-start md:grid-cols-[6rem_1fr_auto]"
                >
                  <span className="font-display text-3xl tabular-nums text-ink/25 md:text-5xl">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-xl font-semibold md:text-3xl">{item.q}</span>
                  <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.4, ease: EASE }} className="grid size-11 place-items-center rounded-full border border-ink/20">
                    <Plus className="size-5" />
                  </motion.span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    id={`a${i}`}
                    role="region"
                    aria-labelledby={`q${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pb-8 ps-[3rem] text-lg leading-relaxed text-ink/75 md:ps-[6rem]">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── Big CTA: smiles that drift away from the cursor ───────────── */
function Floater({ x0, y0, size, rot, tone }: { x0: number; y0: number; size: number; rot: number; tone: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const calm = useCalm();
  const dx = useSpring(0, { stiffness: 60, damping: 12 });
  const dy = useSpring(0, { stiffness: 60, damping: 12 });
  useEffect(() => {
    if (!fine || calm) return;
    const on = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vx = r.left + r.width / 2 - e.clientX;
      const vy = r.top + r.height / 2 - e.clientY;
      const d = Math.hypot(vx, vy);
      const f = Math.max(0, 1 - d / 320) * 90;
      dx.set((vx / (d || 1)) * f);
      dy.set((vy / (d || 1)) * f);
    };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, [fine, calm, dx, dy]);
  return (
    <motion.div ref={ref} aria-hidden className={`absolute grid place-items-center rounded-full ${tone}`} style={{ left: `${x0}%`, top: `${y0}%`, width: size, height: size, x: dx, y: dy, rotate: rot }}>
      <Smile className="w-1/2" strokeWidth={11} />
    </motion.div>
  );
}

export function BigCta() {
  const { lang } = useLanguage();
  const c = copy[lang].cta;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(p, [0, 1], [60, -60]);
  return (
    <section ref={ref} data-bg="#d7ff3a" data-fg="#15130f" className="relative overflow-hidden px-5 py-32 md:px-10 md:py-48">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 font-display text-[22vw] font-bold uppercase leading-none text-ink/[0.06]">
        <MarqueeRow items={[copy[lang].short, copy[lang].short, copy[lang].short]} base={-2} separator={<Smile className="w-[0.5em]" strokeWidth={10} />} />
      </div>
      <motion.div style={{ y }} className="absolute inset-0 hidden md:block">
        <Floater x0={8} y0={14} size={110} rot={-12} tone="bg-ink text-accent" />
        <Floater x0={80} y0={10} size={150} rot={10} tone="bg-ivory text-ink" />
        <Floater x0={72} y0={70} size={96} rot={-6} tone="bg-c3 text-ink" />
        <Floater x0={14} y0={72} size={130} rot={8} tone="bg-c2 text-ink" />
      </motion.div>
      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center gap-10 text-center">
        <h2 className="font-display font-semibold tight text-huge">
          <SplitText text={c.title[0]} mode="words" className="block font-light" />
          <SplitText text={c.title[1]} mode="words" className="block" delay={0.12} />
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <MagneticButton href="/book" variant="ink" size="lg">{c.primary}</MagneticButton>
          <a href={`tel:${shared.phoneE164}`} className="text-base">
            {c.or} <span dir="ltr" className="border-b border-ink font-semibold">{shared.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Location: stylised SVG map, not an iframe ───────────── */
export function Location() {
  const { lang } = useLanguage();
  const l = copy[lang].location;
  const calm = useCalm();
  return (
    <section data-bg="#d8cff2" data-fg="#15130f" className="px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1600px] items-center gap-14 lg:grid-cols-2">
        <div className="space-y-10">
          <p className="tracking-caps text-xs font-semibold text-ink/50">{l.label}</p>
          <h2 className="font-display font-semibold tight text-big">
            {l.lines.map((line) => <span key={line} className="block">{line}</span>)}
          </h2>
          <dl className="max-w-md divide-y divide-ink/15 border-y border-ink/15">
            <dt className="sr-only">{l.hoursTitle}</dt>
            {l.hours.map((h) => (
              <dd key={h.day} className="flex justify-between gap-6 py-4 text-lg">
                <span>{h.day}</span>
                <span className="font-semibold">{h.time}</span>
              </dd>
            ))}
          </dl>
          <MagneticButton href={mapsUrl()} external variant="ink">{l.directions}</MagneticButton>
        </div>

        <figure className="relative aspect-square w-full overflow-hidden rounded-[2.5rem] bg-ivory" role="img" aria-label={l.mapLabel}>
          <svg viewBox="0 0 400 400" className="size-full" aria-hidden>
            <g stroke="#15130f" strokeOpacity="0.12" strokeWidth="1.5" fill="none">
              {Array.from({ length: 9 }).map((_, i) => <path key={`h${i}`} d={`M0 ${40 + i * 42} H400`} />)}
              {Array.from({ length: 9 }).map((_, i) => <path key={`v${i}`} d={`M${30 + i * 44} 0 V400`} />)}
            </g>
            {/* King Fahd Road */}
            <motion.path d="M80 0 L250 400" stroke="#15130f" strokeWidth="14" strokeLinecap="round" fill="none" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE }} />
            <path d="M0 250 Q200 210 400 260" stroke="#15130f" strokeOpacity="0.35" strokeWidth="8" fill="none" />
            <rect x="170" y="150" width="70" height="56" rx="10" fill="#d7ff3a" stroke="#15130f" strokeWidth="2" />
            <text x="96" y="40" fontSize="11" fill="#15130f" fillOpacity="0.55" transform="rotate(67 96 40)">KING FAHD RD</text>
          </svg>
          <div className="absolute left-[51%] top-[38%] -translate-x-1/2 -translate-y-1/2">
            {!calm && <motion.span className="absolute inset-0 rounded-full bg-ink" animate={{ scale: [1, 2.2], opacity: [0.35, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }} />}
            <span className="relative grid size-16 place-items-center rounded-full bg-ink text-accent shadow-xl">
              <Smile className="w-9" strokeWidth={11} />
            </span>
          </div>
        </figure>
      </div>
    </section>
  );
}
