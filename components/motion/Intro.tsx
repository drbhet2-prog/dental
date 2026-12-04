"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCalm } from "@/lib/hooks";
import { Smile } from "@/components/brand/Smile";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { copy } from "@/content/site";

const Ready = createContext(true);
export const useIntroReady = () => useContext(Ready);

/** Smile draws → clinic name rises → curtain lifts. Skipped on repeat visits and for reduced motion. */
export function Intro({ children }: { children: React.ReactNode }) {
  const calm = useCalm();
  const { lang } = useLanguage();
  const [show, setShow] = useState(true);

  useEffect(() => {
    const skip = calm || document.documentElement.classList.contains("no-intro");
    if (skip) {
      const id = requestAnimationFrame(() => setShow(false));
      return () => cancelAnimationFrame(id);
    }
    const t = setTimeout(() => {
      setShow(false);
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {}
    }, 1500);
    return () => clearTimeout(t);
  }, [calm]);

  return (
    <Ready.Provider value={!show}>
      <AnimatePresence>
        {show && (
          <motion.div
            key="intro"
            aria-hidden
            className="intro-overlay fixed inset-0 z-[200] grid place-items-center bg-ink text-ivory"
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex flex-col items-center gap-6">
              <Smile draw className="w-24 text-accent md:w-32" delay={0.1} />
              <div className="overflow-hidden">
                <motion.span
                  className="block font-display text-[9vw] font-semibold tight md:text-[5vw]"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  {copy[lang].name}
                </motion.span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </Ready.Provider>
  );
}
