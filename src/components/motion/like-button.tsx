"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpringSettings } from "@/lib/spring-context";

const DEFAULT_SPRING = { type: "spring" as const, stiffness: 500, damping: 18, mass: 0.8 };

// Eight particles fanned around the heart, each with a slight distance jitter
// so the burst reads organic rather than mechanical.
const PARTICLES = Array.from({ length: 8 }, (_, i) => {
  const angle = (i / 8) * Math.PI * 2;
  const distance = 22 + (i % 2 === 0 ? 6 : 0);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
  };
});

export interface LikeButtonProps {
  /** Controlled liked state. Omit for uncontrolled use. */
  liked?: boolean;
  defaultLiked?: boolean;
  onLikedChange?: (liked: boolean) => void;
  /** Show a running count beside the heart. */
  count?: number;
  className?: string;
}

export function LikeButton({
  liked: controlled,
  defaultLiked = false,
  onLikedChange,
  count,
  className,
}: LikeButtonProps) {
  const spring = useSpringSettings(DEFAULT_SPRING);
  const reduce = useReducedMotion();
  const id = useId();
  const [internal, setInternal] = useState(defaultLiked);
  const liked = controlled ?? internal;

  function toggle() {
    const next = !liked;
    if (controlled === undefined) setInternal(next);
    onLikedChange?.(next);
  }

  const displayCount =
    count === undefined ? undefined : count + (liked && controlled === undefined ? 1 : 0);

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      onClick={toggle}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm outline-none",
        "text-muted-foreground transition-colors hover:text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span className="relative inline-flex h-6 w-6 items-center justify-center">
        {/* Particle burst — only mounts on the liked transition. */}
        <AnimatePresence>
          {liked && !reduce && (
            <span key={`${id}-burst`} className="pointer-events-none absolute inset-0">
              {PARTICLES.map((p, i) => (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-rose-500"
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{ x: p.x, y: p.y, scale: [0, 1, 0], opacity: [1, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              ))}
            </span>
          )}
        </AnimatePresence>
        <motion.span
          initial={false}
          animate={{ scale: liked ? [1, 1.35, 1] : 1 }}
          transition={reduce ? { duration: 0 } : spring}
          className="relative"
        >
          <Heart
            className={cn(
              "h-5 w-5 transition-colors",
              liked ? "fill-rose-500 stroke-rose-500" : "stroke-current",
            )}
          />
        </motion.span>
      </span>
      {displayCount !== undefined && (
        <span className="tabular-nums">{displayCount}</span>
      )}
    </button>
  );
}
