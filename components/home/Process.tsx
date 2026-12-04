"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { copy, steps } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

/** The visit as a horizontal journey: pinned, scrubbed, numbers drifting. Vertical stack on mobile / reduced motion. */
export function Process() {
  const { lang, dir } = useLanguage();
  const c = copy[lang].process;
  const items = steps(lang);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      const nums = gsap.utils.toArray<HTMLElement>("[data-num]", el);
      const imgs = gsap.utils.toArray<HTMLElement>("[data-tilt]", el);
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          pin: true,
          scrub: 0.8,
          start: "top top",
          end: () => `+=${distance()}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const pr = self.progress * nums.length;
            nums.forEach((n, i) => gsap.set(n, { xPercent: (pr - i - 0.5) * -30 }));
            imgs.forEach((n, i) => gsap.set(n, { rotate: (pr - i - 0.5) * 6 }));
            if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      return () => tween.kill();
    });
    // Refresh once fonts/images settle so the pin distance is right
    const id = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      clearTimeout(id);
      mm.revert();
    };
  }, [lang]);

  return (
    // Colour lives on the wrapper, not the pinned element (pin-spacers confuse the BackgroundController)
    <div id="visit" data-bg="#15130f" data-fg="#fbf7ef" data-tone="dark">
      <section ref={section} dir="ltr" className="relative motion-safe:md:h-[100svh] motion-safe:md:overflow-clip" aria-labelledby="process-h">
        {/* The track always runs left → right so the sideways scroll reads in order in both languages */}
        <div ref={track} className="flex flex-col gap-4 px-4 py-24 motion-safe:md:h-full motion-safe:md:w-max motion-safe:md:flex-row motion-safe:md:items-stretch motion-safe:md:gap-6 motion-safe:md:px-10 motion-safe:md:py-10">
          <header dir={dir} className="flex flex-col justify-end px-2 pb-6 text-ivory motion-safe:md:w-[34vw] motion-safe:md:shrink-0 motion-safe:md:pb-16">
            <p className="tracking-caps mb-6 text-xs font-semibold text-ivory/50">{c.label}</p>
            <h2 id="process-h" className="font-display font-semibold tight text-big">{c.title}</h2>
          </header>
          {items.map((s, i) => (
            <article
              key={s.title}
              dir={dir}
              className="relative flex min-h-[80svh] flex-col justify-between overflow-hidden rounded-[2rem] p-6 text-ink motion-safe:md:min-h-0 motion-safe:md:w-[68vw] motion-safe:md:shrink-0 motion-safe:md:flex-row motion-safe:md:gap-10 motion-safe:md:p-10 lg:w-[56vw]"
              style={{ backgroundColor: s.color }}
            >
              <span
                data-num
                aria-hidden
                className="pointer-events-none absolute -bottom-[0.2em] end-4 font-display text-[44vw] font-bold leading-none text-transparent [-webkit-text-stroke:2px_rgba(21,19,15,0.25)] md:text-[24vw]"
              >
                {i + 1}
              </span>
              <div className="relative z-10 flex flex-col justify-between gap-6 motion-safe:md:w-1/2">
                <p className="tracking-caps text-xs font-semibold text-ink/55">0{i + 1} / 0{items.length}</p>
                <div className="space-y-4">
                  <h3 className="font-display text-6xl font-semibold tight md:text-8xl">{s.title}</h3>
                  <p className="max-w-sm text-lg leading-relaxed text-ink/75">{s.body}</p>
                </div>
              </div>
              <div data-tilt className="relative z-10 mt-8 aspect-[4/5] w-full overflow-hidden rounded-[1.5rem] motion-safe:md:mt-0 motion-safe:md:aspect-auto motion-safe:md:w-1/2">
                <img src={s.image} alt={s.alt} loading="lazy" className="size-full object-cover" />
              </div>
            </article>
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-10 bottom-4 hidden h-0.5 bg-ivory/15 motion-safe:md:block">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </section>
    </div>
  );
}
