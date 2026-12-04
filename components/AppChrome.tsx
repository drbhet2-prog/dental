"use client";

import { MotionConfig } from "framer-motion";
import { BackgroundController } from "@/components/motion/BackgroundController";
import { Cursor } from "@/components/motion/Cursor";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Intro } from "@/components/motion/Intro";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingAiChat } from "@/components/ai-chat/FloatingAiChat";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { copy } from "@/content/site";

/** Global client shell: motion config, smooth scroll, page colour, cursor, intro, nav, footer, AI chat. */
export function AppChrome({ children }: { children: React.ReactNode }) {
  const { lang } = useLanguage();
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <a
          href="#main"
          className="fixed start-4 top-4 z-[130] -translate-y-24 rounded-full bg-accent px-5 py-3 font-semibold text-ink focus:translate-y-0"
        >
          {copy[lang].skip}
        </a>
        <BackgroundController />
        <Intro>
          <Navbar />
          <main id="main">{children}</main>
          <SiteFooter />
          <FloatingAiChat />
        </Intro>
        <Cursor />
      </SmoothScroll>
    </MotionConfig>
  );
}
