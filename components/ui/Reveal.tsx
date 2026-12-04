"use client";

import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Image reveal: clip-path wipe + slow de-zoom, subtle hover zoom. Lazy by default. */
export function Reveal({
  src,
  alt,
  className = "",
  imgClassName = "",
  from = "bottom",
  priority,
  style,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  from?: "bottom" | "top" | "left" | "right";
  priority?: boolean;
  style?: React.CSSProperties;
}) {
  const hidden = {
    bottom: "inset(100% 0% 0% 0%)",
    top: "inset(0% 0% 100% 0%)",
    left: "inset(0% 100% 0% 0%)",
    right: "inset(0% 0% 0% 100%)",
  }[from];
  return (
    <motion.div
      className={`overflow-hidden ${className}`}
      style={style}
      initial={{ clipPath: hidden }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <motion.img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={`size-full object-cover transition-transform duration-700 ease-out hover:scale-105 ${imgClassName}`}
        initial={{ scale: 1.25 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE }}
      />
    </motion.div>
  );
}
