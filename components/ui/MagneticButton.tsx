"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { useCalm } from "@/lib/hooks";

type Variant = "accent" | "ink" | "ivory" | "outline";

const styles: Record<Variant, string> = {
  accent: "bg-accent text-ink",
  ink: "bg-ink text-ivory",
  ivory: "bg-ivory text-ink",
  outline: "border border-current text-current",
};

/**
 * Magnetic pill button: drifts toward the cursor, scales slightly, arrow swaps on hover.
 */
export function MagneticButton({
  href,
  children,
  variant = "ink",
  arrow = true,
  className = "",
  strength = 0.35,
  external,
  onClick,
  type,
  size = "md",
}: {
  href?: string;
  children: React.ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  strength?: number;
  external?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  size?: "md" | "lg";
}) {
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  const onMove = (e: React.PointerEvent) => {
    if (calm || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const pad = size === "lg" ? "h-16 px-8 text-lg md:h-20 md:px-10 md:text-xl" : "h-12 px-6 text-base md:h-14 md:px-7";
  const cls = `group relative inline-flex items-center gap-3 rounded-full font-medium whitespace-nowrap transition-[transform,box-shadow] duration-300 ease-out hover:scale-[1.03] active:scale-[0.97] ${pad} ${styles[variant]} ${className}`;

  const inner = (
    <>
      <span className="relative">{children}</span>
      {arrow && (
        <span className="relative grid size-7 place-items-center overflow-hidden rounded-full bg-current/0" aria-hidden>
          <ArrowUpRight className="size-5 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-5 group-hover:-translate-y-5 rtl:-scale-x-100 rtl:group-hover:-translate-x-5" />
          <ArrowUpRight className="absolute size-5 -translate-x-5 translate-y-5 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0 group-hover:translate-y-0 rtl:translate-x-5 rtl:-scale-x-100" />
        </span>
      )}
    </>
  );

  const common = {
    ref: ref as never,
    onPointerMove: onMove,
    onPointerLeave: reset,
    style: { x: sx, y: sy },
    className: cls,
    "data-cursor": "",
  };

  if (href) {
    return (
      <motion.a href={href} {...common} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} onClick={onClick}>
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button type={type ?? "button"} {...common} onClick={onClick}>
      {inner}
    </motion.button>
  );
}
