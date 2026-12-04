"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useScroll } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { SplitText } from "@/components/ui/SplitText";
import { Smile, SmileDivider } from "@/components/brand/Smile";
import { copy, mapsUrl, shared } from "@/content/site";

export function SiteFooter() {
  const { lang, t } = useLanguage();
  const c = copy[lang];
  const isHome = usePathname() === "/";
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);

  return (
    <footer
      ref={ref}
      // Only the home page hands its colour to the footer; inner pages keep their calm cream background.
      {...(isHome ? { "data-bg": "#15130f", "data-fg": "#fbf7ef", "data-tone": "dark" } : {})}
      className="relative mt-24 rounded-t-[2.5rem] bg-ink px-5 pb-10 pt-16 text-ivory md:rounded-t-[4rem] md:px-10 md:pt-24"
    >
      <div className="mx-auto max-w-[1600px]">
        <SmileDivider progress={scrollYProgress} className="text-accent" />
        <h2 className="mt-6 font-display font-semibold uppercase tight text-[clamp(3.5rem,15vw,16rem)]">
          <SplitText text={c.footer.signoff[0]} mode={lang === "ar" ? "words" : "chars"} className="block" />
          <SplitText text={c.footer.signoff[1]} mode={lang === "ar" ? "words" : "chars"} className="block text-accent" delay={0.15} />
        </h2>

        <div className="mt-16 grid gap-10 border-t border-ivory/15 pt-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Smile className="w-14 text-accent" strokeWidth={10} />
            <p className="font-display text-lg font-semibold">{c.name}</p>
          </div>
          <div>
            <p className="tracking-caps mb-4 text-xs text-ivory/50">{c.footer.links}</p>
            <ul className="space-y-2.5">
              {c.nav.map((n) => (
                <li key={n.id}>
                  <a href={href(n.id)} className="transition-colors hover:text-accent">{n.label}</a>
                </li>
              ))}
              <li><Link href="/book" className="transition-colors hover:text-accent">{t.nav.book}</Link></li>
              <li><Link href="/my-appointments" className="transition-colors hover:text-accent">{t.nav.myAppointments}</Link></li>
            </ul>
          </div>
          <div>
            <p className="tracking-caps mb-4 text-xs text-ivory/50">{c.footer.contact}</p>
            <ul className="space-y-2.5">
              <li><a href={`tel:${shared.phoneE164}`} dir="ltr" className="transition-colors hover:text-accent">{shared.phoneDisplay}</a></li>
              <li><a href={`mailto:${shared.email}`} className="transition-colors hover:text-accent">{shared.email}</a></li>
              <li><a href={mapsUrl()} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-accent">{c.location.lines.join(" ")} ↗</a></li>
            </ul>
          </div>
          <div>
            <p className="tracking-caps mb-4 text-xs text-ivory/50">{c.location.hoursTitle}</p>
            <ul className="space-y-2.5">
              {c.location.hours.map((h) => (
                <li key={h.day} className="flex justify-between gap-4"><span>{h.day}</span><span className="text-ivory/60">{h.time}</span></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 text-xs text-ivory/50">
          <p>© {c.name}. {c.footer.rights}</p>
          <Link href="/login" className="transition-colors hover:text-ivory">{c.footer.staff}</Link>
        </div>
      </div>
    </footer>
  );
}
