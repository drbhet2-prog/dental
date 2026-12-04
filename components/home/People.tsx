"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SplitText } from "@/components/ui/SplitText";
import { Reveal } from "@/components/ui/Reveal";
import { useCalm } from "@/lib/hooks";
import { copy, people, type Person } from "@/content/site";

const MASKS = ["rounded-t-[999px] rounded-b-[2rem]", "rounded-[2rem]", "rounded-[999px]"];

function Portrait({ person, i }: { person: Person; i: number }) {
  const calm = useCalm();
  const { dir } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const sign = (i % 2 === 0 ? 1 : -1) * (dir === "rtl" ? -1 : 1);
  const nameX = useTransform(p, [0, 1], [`${8 * sign}%`, `${-8 * sign}%`]);
  const flip = i % 2 === 1;

  return (
    <article ref={ref} className={`group relative grid items-center gap-8 md:grid-cols-12 ${flip ? "" : ""}`}>
      {/* Name set huge behind / overlapping the photo */}
      <motion.p
        aria-hidden
        style={calm ? undefined : { x: nameX }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-0 -translate-y-1/2 whitespace-nowrap text-center font-display text-[15vw] font-bold uppercase leading-none tight text-ink/[0.07] md:text-[11vw]"
      >
        {person.name}
      </motion.p>
      <div className={`relative md:col-span-5 ${flip ? "md:col-start-7" : "md:col-start-2"}`}>
        <Reveal src={person.image} alt={person.alt} from={flip ? "top" : "bottom"} className={`aspect-[4/5] ${MASKS[i % MASKS.length]}`} style={{ backgroundColor: person.color }} />
      </div>
      <div className={`relative space-y-4 md:col-span-4 ${flip ? "md:col-start-2 md:row-start-1" : "md:col-start-8"}`}>
        <p className="tracking-caps text-xs font-semibold text-ink/50">0{i + 1}</p>
        <h3 className="font-display text-5xl font-semibold tight md:text-6xl">{person.name}</h3>
        <p className="text-base font-semibold">{person.role}</p>
        <p className="max-w-sm text-lg leading-relaxed text-ink/70">{person.bio}</p>
      </div>
    </article>
  );
}

export function People() {
  const { lang } = useLanguage();
  const c = copy[lang].people;
  return (
    <section id="team" data-bg="#fbf7ef" data-fg="#15130f" className="relative px-5 py-28 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1600px] space-y-24 md:space-y-36">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SplitText as="h2" text={c.title} mode="words" className="max-w-4xl font-display font-semibold tight text-big" />
          <p className="tracking-caps text-xs font-semibold text-ink/50">{c.label}</p>
        </div>
        {people(lang).map((p, i) => <Portrait key={p.slug} person={p} i={i} />)}
      </div>
    </section>
  );
}
