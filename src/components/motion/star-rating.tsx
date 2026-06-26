"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpringSettings } from "@/lib/spring-context";

const DEFAULT_SPRING = { type: "spring" as const, stiffness: 400, damping: 12, mass: 0.6 };

export interface StarRatingProps {
  /** Controlled value (1-based). Omit for uncontrolled use. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  count?: number;
  readOnly?: boolean;
  size?: number;
  className?: string;
}

export function StarRating({
  value: controlled,
  defaultValue = 0,
  onChange,
  count = 5,
  readOnly = false,
  size = 28,
  className,
}: StarRatingProps) {
  const spring = useSpringSettings(DEFAULT_SPRING);
  const reduce = useReducedMotion();
  const [internal, setInternal] = useState(defaultValue);
  const [hovered, setHovered] = useState(0);

  const value = controlled ?? internal;
  // Hover preview wins while pointing; otherwise show the committed value.
  const active = hovered || value;

  function select(next: number) {
    if (readOnly) return;
    // Click the only lit star to clear back to zero.
    const resolved = next === value ? 0 : next;
    if (controlled === undefined) setInternal(resolved);
    onChange?.(resolved);
  }

  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      className={cn("inline-flex items-center gap-1", className)}
      onPointerLeave={() => setHovered(0)}
    >
      {Array.from({ length: count }, (_, i) => {
        const index = i + 1;
        const lit = index <= active;
        return (
          <motion.button
            key={index}
            type="button"
            role="radio"
            aria-checked={index === value}
            aria-label={`${index} star${index > 1 ? "s" : ""}`}
            disabled={readOnly}
            onClick={() => select(index)}
            onPointerEnter={() => !readOnly && setHovered(index)}
            whileTap={readOnly || reduce ? undefined : { scale: 0.85 }}
            animate={{ scale: lit && !reduce ? [1, 1.25, 1] : 1 }}
            transition={reduce ? { duration: 0 } : spring}
            className={cn(
              "rounded-md outline-none",
              !readOnly && "cursor-pointer",
              "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            )}
          >
            <Star
              style={{ width: size, height: size }}
              className={cn(
                "transition-colors duration-150",
                lit
                  ? "fill-amber-400 stroke-amber-400"
                  : "fill-transparent stroke-muted-foreground/50",
              )}
            />
          </motion.button>
        );
      })}
    </div>
  );
}
