"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, Clock } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SplitText } from "@/components/ui/SplitText";
import { useCalm, useFinePointer } from "@/lib/hooks";
import { copy, offerings } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Hover list: rows expand, a photo follows the cursor, and the whole page takes the service colour. */
export function Services() {
  const { lang, dir } = useLanguage();
  const c = copy[lang];
  const items = offerings(lang);
  const fine = useFinePointer();
  const calm = useCalm();
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 20 });
  const sy = useSpring(y, { stiffness: 180, damping: 20 });
  const shift = dir === "rtl" ? -24 : 24;
  const fmt = new Intl.NumberFormat(lang === "ar" ? "ar-SA" : "en-US");

  return (
    <section
      id="services"
      data-bg={active === null ? "#f2ebdf" : items[active].color}
      data-fg="#15130f"
      onPointerMove={(e) => {
        x.set(e.clientX);
        y.set(e.clientY);
      }}
      onPointerLeave={() => fine && setActive(null)}
      className="relative px-5 py-24 md:px-10 md:py-36"
    >
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6 md:mb-20">
          <SplitText as="h2" text={c.services.title} mode="words" className="max-w-4xl font-display font-semibold tight text-big" />
          <p className="tracking-caps text-xs font-semibold text-ink/50">{c.services.label} — 0{items.length}</p>
        </div>

        <ul className="border-b border-ink/15">
          {items.map((it, i) => {
            const open = active === i;
            return (
              <li key={it.slug} className="border-t border-ink/15">
                <button
                  aria-expanded={open}
                  aria-controls={`svc-${it.slug}`}
                  onMouseEnter={() => fine && setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => !fine && setActive(open ? null : i)}
                  data-cursor={fine ? (lang === "ar" ? "اكتشف" : "View") : undefined}
                  className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-6 text-start md:grid-cols-[5rem_1fr_auto_auto] md:gap-8 md:py-8"
                >
                  <span className="text-sm tabular-nums text-ink/45">{String(i + 1).padStart(2, "0")}</span>
                  <motion.span
                    animate={{ x: open ? shift : 0 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="font-display text-[8.5vw] font-medium leading-[1] tight md:text-[4.6vw]"
                  >
                    {it.name}
                  </motion.span>
                  <span className="hidden items-center gap-5 text-sm text-ink/60 md:flex">
                    <span className="inline-flex items-center gap-1.5"><Clock className="size-4" />{fmt.format(it.duration)} {c.minutes}</span>
                    <span className="font-semibold text-ink">{fmt.format(it.price)} {c.currency}</span>
                  </span>
                  <span className="grid size-11 place-items-center rounded-full border border-ink/20 transition-all duration-500 group-hover:rotate-45 group-hover:bg-ink group-hover:text-ivory group-aria-expanded:rotate-45 group-aria-expanded:bg-ink group-aria-expanded:text-ivory md:size-14">
                    <ArrowUpRight className="size-5 rtl:-scale-x-100" />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      id={`svc-${it.slug}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-8 ps-[2.5rem] md:grid-cols-[1fr_auto] md:ps-[5rem] md:pb-10">
                        <div className="max-w-xl space-y-5">
                          <p className="text-lg leading-relaxed text-ink/75 md:text-xl">{it.description}</p>
                          <p className="flex gap-5 text-sm text-ink/60 md:hidden">
                            <span>{fmt.format(it.duration)} {c.minutes}</span>
                            <span className="font-semibold text-ink">{fmt.format(it.price)} {c.currency}</span>
                          </p>
                          <Link href="/book" className="inline-flex items-center gap-2 border-b border-ink pb-0.5 text-sm font-semibold">
                            {c.services.book} <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                          </Link>
                        </div>
                        {/* Touch / reduced motion: image inline instead of following the cursor */}
                        {(!fine || calm) && (
                          <img src={it.image} alt={it.alt} loading="lazy" className="aspect-[4/5] w-48 rounded-[1.5rem] object-cover md:w-56" />
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>

      {fine && !calm && (
        <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-30 w-[19vw] max-w-[300px]" style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%" }}>
          <AnimatePresence mode="popLayout">
            {active !== null && (
              <motion.img
                key={active}
                src={items[active].image}
                alt=""
                className="aspect-[4/5] w-full rounded-[2rem] object-cover shadow-2xl"
                initial={{ opacity: 0, scale: 0.7, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.8, rotate: 6 }}
                transition={{ duration: 0.5, ease: EASE }}
              />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}
