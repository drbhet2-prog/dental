"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import { useIntroReady } from "@/components/motion/Intro";
import { Smile } from "@/components/brand/Smile";
import { copy, shared } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Navbar() {
  const { lang, t, toggleLang } = useLanguage();
  const c = copy[lang];
  const pathname = usePathname();
  const isHome = pathname === "/";
  const ready = useIntroReady();
  const { scrollY } = useScroll();
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const { stop, start, scrollTo } = useSmoothScroll();
  const menuBtn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useMotionValueEvent(scrollY, "change", (v) => setCompact(v > 80));

  // Active section on the home page
  useEffect(() => {
    if (!isHome) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    const id = requestAnimationFrame(() => c.nav.forEach((n) => { const el = document.getElementById(n.id); if (el) io.observe(el); }));
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
    };
  }, [isHome, c.nav]);

  // Mobile menu: lock scroll, Esc closes, focus management
  useEffect(() => {
    if (!open) return;
    stop();
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const btn = menuBtn.current;
    return () => {
      start();
      window.removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [open, stop, start]);

  const href = (id: string) => (isHome ? `#${id}` : `/#${id}`);
  const shownActive = isHome ? active : null;

  return (
    <motion.header
      initial={{ y: -40, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -40, opacity: 0 }}
      transition={{ duration: 0.8, delay: 0.9, ease: EASE }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-5 md:pt-4"
    >
      <motion.nav
        aria-label={lang === "ar" ? "الرئيسية" : "Main"}
        animate={{
          maxWidth: compact ? 1040 : 1600,
          backgroundColor: compact ? "rgba(21,19,15,0.88)" : "rgba(21,19,15,0)",
          color: compact ? "#fbf7ef" : "var(--page-fg)",
          paddingInline: compact ? 10 : 6,
        }}
        transition={{ duration: 0.6, ease: EASE }}
        style={{ backdropFilter: compact ? "blur(14px)" : "none" }}
        className="mx-auto flex h-14 items-center justify-between gap-3 rounded-full md:h-16"
      >
        <Link href="/" className="group flex items-center gap-2.5 ps-2 font-display text-base font-semibold md:text-lg" aria-label={c.name}>
          <span className="grid size-9 place-items-center rounded-full bg-accent text-ink transition-transform duration-500 ease-out group-hover:rotate-[-12deg] md:size-10">
            <Smile className="w-6" strokeWidth={12} />
          </span>
          <span className="hidden whitespace-nowrap sm:inline">{c.name}</span>
        </Link>

        <ul className="hidden items-center gap-1 text-sm font-medium lg:flex">
          {c.nav.map((n) => (
            <li key={n.id}>
              <a href={href(n.id)} aria-current={shownActive === n.id ? "true" : undefined} className="relative block rounded-full px-4 py-2 transition-opacity hover:opacity-70">
                {shownActive === n.id && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-current/10" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                {n.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/my-appointments" aria-current={pathname === "/my-appointments" ? "page" : undefined} className="block rounded-full px-4 py-2 transition-opacity hover:opacity-70">
              {t.nav.myAppointments}
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-1.5 md:gap-2">
          <button
            onClick={toggleLang}
            lang={lang === "ar" ? "en" : "ar"}
            className="h-10 rounded-full px-3.5 text-sm font-semibold transition-colors hover:bg-current/10"
            aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
          >
            {lang === "ar" ? "EN" : "ع"}
          </button>
          <Link
            href="/book"
            className="hidden h-10 items-center rounded-full bg-accent px-5 text-sm font-semibold text-ink transition-transform duration-300 hover:scale-[1.04] active:scale-[0.97] sm:inline-flex md:h-11"
          >
            {t.nav.book}
          </Link>
          <button
            ref={menuBtn}
            onClick={() => setOpen(true)}
            className="grid size-10 place-items-center rounded-full transition-colors hover:bg-current/10 lg:hidden"
            aria-label={c.menu.open}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={c.menu.open}
            className="fixed inset-0 z-[60] flex flex-col bg-c4 px-6 pb-8 pt-5 text-ink"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex items-center justify-between">
              <Smile className="w-12" strokeWidth={10} draw delay={0.3} />
              <button onClick={() => setOpen(false)} className="grid size-12 place-items-center rounded-full bg-ink text-ivory" aria-label={c.menu.close}>
                <X className="size-5" />
              </button>
            </div>
            <ul className="mt-10 flex flex-1 flex-col justify-center gap-1">
              {[...c.nav.map((n) => ({ href: href(n.id), label: n.label })), { href: "/book", label: t.nav.book }, { href: "/my-appointments", label: t.nav.myAppointments }].map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.div initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE }}>
                    <Link ref={i === 0 ? firstLink : undefined} href={l.href}
                      onClick={(e) => {
                        setOpen(false);
                        if (l.href.startsWith("#")) {
                          // Lenis is stopped while the menu is open — scroll once it has restarted
                          e.preventDefault();
                          setTimeout(() => scrollTo(l.href), 80);
                        }
                      }} className="block py-1 font-display text-[12vw] font-semibold leading-[1.1] tight sm:text-7xl">
                      {l.label}
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-ink/15 pt-5 text-sm">
              <a href={`tel:${shared.phoneE164}`} dir="ltr" className="font-semibold">{shared.phoneDisplay}</a>
              <span className="text-ink/60">{c.location.lines.join(" ")}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
