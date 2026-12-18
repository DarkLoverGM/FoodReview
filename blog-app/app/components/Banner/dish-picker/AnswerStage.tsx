"use client";
import { motion, type TargetAndTransition, type Transition } from "motion/react";
import { optionPosition, type Option, type Phase, type Question } from "./questions";
import Vortex from "./Vortex";

export default function AnswerStage({
  question,
  phase,
  chosen,
  onChoose,
  orLabel,
}: {
  question: Question;
  phase: Phase;
  chosen: Option | null;
  onChoose: (o: Option) => void;
  orLabel: string;
}) {
  const n = question.options.length;
  const pair = n === 2;

  const optionTarget = (o: Option, i: number): { animate: TargetAndTransition; transition: Transition } => {
    const p = optionPosition(i, n);
    const isChosen = chosen?.key === o.key;
    const centre = { left: "50%", top: "50%" };
    if (phase === "ask")
      return {
        animate: {
          left: `${p.x}%`,
          top: `${p.y}%`,
          scale: 1,
          opacity: 1,
          rotate: 0,
          filter: "blur(0px)",
        },
        transition: {
          type: "spring",
          stiffness: 260,
          damping: 20,
          delay: i * 0.06,
        },
      };
    if (!isChosen)
      return {
        animate: { scale: 0, opacity: 0 },
        transition: { duration: 0.25 },
      };
    if (phase === "chosen")
      return {
        animate: {
          ...centre,
          scale: 0.7,
          opacity: 1,
          rotate: 0,
          filter: "blur(0px)",
        },
        transition: { type: "spring", stiffness: 220, damping: 22 },
      };
    // suck: spiral down into the vortex
    return {
      animate: {
        ...centre,
        scale: 0,
        opacity: 0,
        rotate: 720,
        filter: "blur(3px)",
      },
      transition: { duration: 0.85, ease: [0.6, 0, 0.9, 0.4] },
    };
  };

  return (
    <div className={"relative mx-auto w-full " + (pair ? "aspect-2/1" : "aspect-square")}>
      {/* Ellipse track for 3+ answers */}
      {!pair && (
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={phase === "ask" ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0, opacity: 0, rotate: 180 }}
          transition={{ duration: phase === "ask" ? 0.4 : 0.6 }}
          className="absolute inset-x-[16%] inset-y-[12%] rounded-[50%] border-2 border-dashed border-outline-variant"
        />
      )}

      {/* Centre: "or" for pairs, a pulsing "?" orb otherwise */}
      <motion.div
        initial={{ scale: 0 }}
        animate={phase === "ask" ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <motion.span
          animate={{ scale: [1, 1.12, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className={
            "grid place-items-center rounded-full bg-primary-fixed font-heading font-bold text-on-primary-fixed " +
            (pair ? "size-9 text-label-md" : "size-12 text-headline-sm")
          }
        >
          {pair ? orLabel : "?"}
        </motion.span>
      </motion.div>

      {phase === "suck" && <Vortex />}

      {question.options.map((o, i) => {
        const { animate, transition } = optionTarget(o, i);
        return (
          <motion.button
            key={o.key}
            onClick={() => onChoose(o)}
            disabled={phase !== "ask"}
            style={{ x: "-50%", y: "-50%" }}
            initial={{
              left: "50%",
              top: "50%",
              scale: 0,
              opacity: 0,
              rotate: 0,
              filter: "blur(0px)",
            }}
            animate={animate}
            transition={transition}
            whileHover={phase === "ask" ? { scale: 1.08 } : undefined}
            whileTap={phase === "ask" ? { scale: 0.92 } : undefined}
            className={
              "absolute z-10 rounded-full px-3 py-2 text-center text-label-sm leading-snug font-semibold text-balance shadow-md sm:text-label-md " +
              (pair ? "max-w-[44%] " : "max-w-[42%] ") +
              (chosen?.key === o.key
                ? "bg-primary text-on-primary"
                : "bg-surface-container-lowest text-on-surface ring-1 ring-outline-variant hover:bg-primary-fixed")
            }
          >
            {o.label}
          </motion.button>
        );
      })}
    </div>
  );
}
