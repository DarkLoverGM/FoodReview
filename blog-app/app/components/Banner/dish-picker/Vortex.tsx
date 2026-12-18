"use client";
import { motion } from "motion/react";

/** Swirl that contracts into the centre while the chosen answer spirals in. */
export default function Vortex() {
  const particles = Array.from({ length: 10 }, (_, i) => (i * 2 * Math.PI) / 10);
  return (
    <div className="pointer-events-none absolute inset-0">
      <motion.div
        className="absolute top-1/2 left-1/2 size-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, transparent, rgb(202 74 28 / 0.55), transparent 35%, rgb(254 166 25 / 0.5), transparent 70%, rgb(78 69 213 / 0.4), transparent)",
          maskImage: "radial-gradient(circle, transparent 12%, black 40%, transparent 72%)",
        }}
        initial={{ scale: 1.3, rotate: 0, opacity: 0 }}
        animate={{ scale: 0, rotate: -720, opacity: [0, 1, 1, 0] }}
        transition={{ duration: 1, ease: [0.5, 0, 0.9, 0.5] }}
      />
      {particles.map((a, i) => (
        <motion.span
          key={i}
          className="absolute top-1/2 left-1/2 size-2 rounded-full bg-primary"
          initial={{
            x: Math.cos(a) * 110,
            y: Math.sin(a) * 110,
            opacity: 0,
            scale: 1,
          }}
          animate={{ x: 0, y: 0, opacity: [0, 1, 0], scale: 0.2 }}
          transition={{
            duration: 0.7,
            delay: 0.1 + (i % 5) * 0.05,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}
