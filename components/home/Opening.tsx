"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useIntroReady } from "@/components/motion/Intro";
import { SplitText } from "@/components/ui/SplitText";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Marquee } from "@/components/ui/Marquee";
import { Counter } from "@/components/ui/Counter";
import { Smile } from "@/components/brand/Smile";
import { useCalm, useFinePointer } from "@/lib/hooks";
import { copy, openAiChat } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Glossy quasi-3D pearl built from layered gradients — the hero object that travels into the manifesto. */
function Pearl() {
  return (
    <svg viewBox="0 0 200 200" className="size-full drop-shadow-[0_40px_40px_rgba(21,19,15,0.25)]" aria-hidden>
      <defs>
        <radialGradient id="pearl-body" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#f7f1e6" />
          <stop offset="70%" stopColor="#dccfbb" />
          <stop offset="100%" stopColor="#a8987f" />
        </radialGradient>
        <radialGradient id="pearl-iris" cx="70%" cy="75%" r="50%">
          <stop offset="0%" stopColor="#d8cff2" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#d8cff2" stopOpacity="0" />
        </radialGradient>
        <filter id="pearl-blur"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <circle cx="100" cy="100" r="92" fill="url(#pearl-body)" />
      <circle cx="100" cy="100" r="92" fill="url(#pearl-iris)" />
      <ellipse cx="72" cy="62" rx="30" ry="20" fill="#fff" opacity="0.85" filter="url(#pearl-blur)" />
      <ellipse cx="66" cy="56" rx="9" ry="6" fill="#fff" />
    </svg>
  );
}

function LitWord({ p, range, children }: { p: MotionValue<number>; range: [number, number]; children: string }) {
  const calm = useCalm();
  const o = useTransform(p, range, [0.14, 1]);
  return (
    <motion.span style={{ opacity: calm ? 1 : o }} className="inline-block me-[0.25em]">
      {children}
    </motion.span>
  );
}

export function Opening() {
  const { lang, dir } = useLanguage();
  const c = copy[lang];
  const ready = useIntroReady();
  const calm = useCalm();
  const fine = useFinePointer();
  const wrap = useRef<HTMLDivElement>(null);
  const lit = useRef<HTMLParagraphElement>(null);
  const sign = dir === "rtl" ? -1 : 1;
  const splitMode = lang === "ar" ? "words" : "chars";

  // Cursor tilt for the hero image + pearl
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 14 });
  const px = useSpring(useTransform(mx, [-0.5, 0.5], [-24, 24]), { stiffness: 90, damping: 16 });
  const py = useSpring(useTransform(my, [-0.5, 0.5], [-18, 18]), { stiffness: 90, damping: 16 });
  useEffect(() => {
    if (!fine || calm) return;
    const on = (e: PointerEvent) => {
      mx.set(e.clientX / innerWidth - 0.5);
      my.set(e.clientY / innerHeight - 0.5);
    };
    addEventListener("pointermove", on, { passive: true });
    return () => removeEventListener("pointermove", on);
  }, [fine, calm, mx, my]);

  // Pearl travels from the hero down into the manifesto
  const { scrollYProgress: p } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const travelY = useTransform(p, [0, 0.55], ["0vh", "118vh"]);
  const travelX = useTransform(p, [0, 0.55], ["0vw", `${-34 * sign}vw`]);
  const travelScale = useTransform(p, [0, 0.55], [1, 0.42]);
  const travelRotate = useTransform(p, [0, 0.55], [0, -120 * sign]);
  const imgY = useTransform(p, [0, 0.3], ["0%", "12%"]);

  const { scrollYProgress: litP } = useScroll({ target: lit, offset: ["start 85%", "end 50%"] });
  const words = c.manifesto.text.split(" ");

  return (
    <div ref={wrap} className="relative">
      {/* ── Hero ── */}
      <section id="top" data-bg="#f2ebdf" data-fg="#15130f" className="relative min-h-[100svh] px-5 pb-16 pt-28 md:px-10 md:pt-32">
        <div className="mx-auto grid max-w-[1600px] items-end gap-10 lg:grid-cols-[1.35fr_1fr]">
          <div className="relative z-10">
            <motion.p
              className="tracking-caps mb-6 text-xs font-semibold text-ink/60 md:mb-10"
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.05, ease: EASE }}
            >
              {c.hero.kicker}
            </motion.p>
            <h1 className="font-display font-semibold tight text-huge" aria-label={c.hero.lines.join(" ")}>
              {c.hero.lines.map((line, i) => {
                const isHi = line.toLowerCase().includes(c.hero.highlight.toLowerCase());
                return (
                  <span key={i} className={`relative block ${i === 1 ? "ps-[8vw] font-light" : ""}`} aria-hidden>
                    {isHi ? (
                      <span className="relative inline-block">
                        <motion.span
                          aria-hidden
                          className="absolute inset-x-[-0.12em] bottom-[0.08em] top-[0.45em] -z-10 origin-[var(--o)] rounded-full bg-accent"
                          style={{ ["--o" as string]: dir === "rtl" ? "right" : "left" }}
                          initial={{ scaleX: 0 }}
                          animate={ready ? { scaleX: 1 } : {}}
                          transition={{ duration: 0.9, delay: 0.75, ease: EASE }}
                        />
                        <SplitText text={line} mode={splitMode} play={ready} delay={0.1 + i * 0.14} />
                      </span>
                    ) : (
                      <SplitText text={line} mode={splitMode} play={ready} delay={0.1 + i * 0.14} />
                    )}
                  </span>
                );
              })}
            </h1>

            <motion.div
              className="mt-10 flex max-w-xl flex-col gap-8 md:mt-14"
              initial={{ opacity: 0, y: 24 }}
              animate={ready ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.85, ease: EASE }}
            >
              <p className="text-lg leading-relaxed text-ink/75 md:text-xl">{c.hero.body}</p>
              <div className="flex flex-wrap items-center gap-3">
                <MagneticButton href="/book" variant="ink" size="lg">{c.hero.primary}</MagneticButton>
                <button onClick={openAiChat} className="group inline-flex h-16 items-center gap-3 rounded-full px-4 text-base font-medium md:h-20">
                  <span className="grid size-10 place-items-center rounded-full border border-ink/25 transition-colors group-hover:bg-ink group-hover:text-ivory">
                    <Smile className="w-5" strokeWidth={12} />
                  </span>
                  <span className="border-b border-ink/30 pb-0.5 transition-colors group-hover:border-ink">{c.hero.secondary}</span>
                </button>
              </div>
            </motion.div>
          </div>

          {/* Visual: arch-masked portrait that tilts toward the cursor */}
          <motion.div
            className="relative mx-auto w-full max-w-[520px] lg:mx-0"
            initial={{ opacity: 0, scale: 0.9, rotate: -4 * sign }}
            animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}}
            transition={{ duration: 1.1, delay: 0.45, ease: EASE }}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] bg-c2">
              <motion.img
                src="/images/hero.jpg"
                alt={c.hero.imageAlt}
                fetchPriority="high"
                className="absolute inset-0 size-full scale-110 object-cover"
                style={{ y: imgY }}
              />
            </div>
            <motion.div
              aria-hidden
              className="absolute -bottom-6 end-[-6%] grid size-24 place-items-center rounded-full bg-ink text-accent md:size-28"
              animate={calm ? {} : { rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
                <defs><path id="ring" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" /></defs>
                <text fontSize="10.5" fill="#fbf7ef" letterSpacing="2"><textPath href="#ring">SMART DENTAL · RIYADH · SMART DENTAL · RIYADH ·</textPath></text>
              </svg>
              <Smile className="w-9" strokeWidth={12} />
            </motion.div>
          </motion.div>
        </div>

        {/* Travelling pearl */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute start-[52%] top-[54%] z-20 hidden w-[13vw] max-w-[220px] md:block"
          style={{ y: travelY, x: travelX, scale: travelScale, rotate: travelRotate }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={ready ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, delay: 0.7, ease: EASE }}
            style={{ x: px, y: py }}
          >
            <motion.div animate={calm ? {} : { y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
              <Pearl />
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.p
          aria-hidden
          className="tracking-caps absolute bottom-6 start-5 hidden text-[11px] text-ink/50 md:start-10 md:block"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ delay: 1.4 }}
        >
          ↓ {c.hero.scroll}
        </motion.p>
      </section>

      {/* ── Marquee band straddling hero / manifesto ── */}
      <div className="relative z-10 -my-4">
        <Marquee items={c.marquee} />
      </div>

      {/* ── Manifesto: words light up as you read ── */}
      <section id="about" data-bg="#f2ebdf" data-fg="#15130f" className="relative px-5 py-32 md:px-10 md:py-48">
        <div className="mx-auto max-w-[1400px]">
          <p className="tracking-caps mb-10 text-xs font-semibold text-ink/50">{c.manifesto.label}</p>
          <p ref={lit} className="font-display font-medium leading-[1.12] text-large md:text-big md:leading-[1.05]" aria-label={c.manifesto.text}>
            <span aria-hidden>
              {words.map((w, i) => (
                <LitWord key={i} p={litP} range={[i / words.length, (i + 1) / words.length]}>
                  {w}
                </LitWord>
              ))}
            </span>
          </p>
          <dl className="mt-20 grid gap-10 sm:grid-cols-3 md:mt-28">
            {c.manifesto.stats.map((s) => (
              <div key={s.label} className="border-t border-ink/20 pt-5">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <Counter value={s.value} suffix={s.suffix ?? ""} className="font-display text-6xl font-semibold tight md:text-8xl" />
                  <p className="mt-3 text-sm text-ink/60" aria-hidden>{s.label}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
