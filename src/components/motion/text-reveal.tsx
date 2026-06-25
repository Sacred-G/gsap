"use client";

import { motion, type Transition, useInView, useReducedMotion } from "motion/react";
import { useRef, type ElementType, type ReactNode } from "react";
import { EASE_OUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

type SplitMode = "word" | "char";

export interface TextRevealProps {
  text: string | string[];
  as?: ElementType;
  className?: string;
  split?: SplitMode;
  stagger?: number;
  delay?: number;
  blur?: number;
  yOffset?: string | number;
  spring?: { stiffness?: number; damping?: number; mass?: number };
  once?: boolean;
  whileInView?: boolean;
  children?: ReactNode;
}

const DEFAULT_SPRING = { stiffness: 140, damping: 26, mass: 1.2 };

export function TextReveal({
  text,
  as: Comp = "span",
  className,
  split = "word",
  stagger = 0.09,
  delay = 0,
  blur = 12,
  yOffset = "40%",
  spring,
  once = true,
  whileInView = false,
  children,
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, amount: 0.4 });
  const reduce = useReducedMotion();
  const shouldAnimate = whileInView ? inView : true;

  const lines = Array.isArray(text) ? text : [text];
  const s = { ...DEFAULT_SPRING, ...spring };

  // Pre-calculate line units and their absolute indices to avoid mutation during JSX rendering
  const lineUnits = lines.map((line) => split === "word" ? line.split(" ") : Array.from(line));
  const processedLines = lineUnits.map((units, lineIdx) => {
    const prevUnitsCount = lineUnits.slice(0, lineIdx).reduce((acc, curr) => acc + curr.length, 0);
    const processedUnits = units.map((unit, unitIdx) => {
      const index = prevUnitsCount + unitIdx;
      return { unit, index, isLast: unitIdx === units.length - 1 };
    });
    return { lineKey: `${lines[lineIdx]}-${lineIdx}`, units: processedUnits };
  });

  return (
    <Comp ref={ref} className={cn("block", className)}>
      {processedLines.map(({ lineKey, units }) => {
        const unitCounts = new Map<string, number>();

        return (
          <span key={lineKey} className="block">
            {units.map(({ unit, index, isLast }) => {
              const d = delay + index * stagger;
              const unitCount = unitCounts.get(unit) ?? 0;
              unitCounts.set(unit, unitCount + 1);
              const unitKey = `${unit}-${unitCount}`;
              const initial = reduce
                ? { opacity: 0 }
                : { y: yOffset, opacity: 0, filter: `blur(${blur}px)` };
              const animate = shouldAnimate
                ? reduce
                  ? { opacity: 1 }
                  : { y: 0, opacity: 1, filter: "blur(0px)" }
                : initial;
              const transition: Transition = reduce
                ? { opacity: { duration: 0.25, ease: EASE_OUT, delay: d * 0.3 } }
                : {
                    y: { type: "spring" as const, ...s, delay: d },
                    opacity: { duration: 0.7, ease: EASE_OUT, delay: d },
                    filter: { duration: 0.9, ease: EASE_OUT, delay: d },
                  };
              return (
                <motion.span
                  key={unitKey}
                  initial={initial}
                  animate={animate}
                  transition={transition}
                  className="inline-block will-change-transform"
                >
                  {unit}
                  {split === "word" && !isLast ? (
                    <span className="inline-block">&nbsp;</span>
                  ) : null}
                </motion.span>
              );
            })}
          </span>
        );
      })}
      {children}
    </Comp>
  );
}
