"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  /** Radius of the cursor glow in pixels. */
  radius?: number;
  /** Glow color (any CSS color). Defaults to the primary token. */
  color?: string;
}

// A card that tracks the cursor with a soft radial glow and a brighter
// border highlight. Motion values keep pointer updates off React's render path.
export function SpotlightCard({
  children,
  className,
  radius = 320,
  color = "hsl(var(--primary) / 0.15)",
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Start off-canvas so nothing glows until the cursor enters.
  const mouseX = useMotionValue(-radius);
  const mouseY = useMotionValue(-radius);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  function handlePointerLeave() {
    mouseX.set(-radius);
    mouseY.set(-radius);
  }

  const glow = useMotionTemplate`radial-gradient(${radius}px circle at ${mouseX}px ${mouseY}px, ${color}, transparent 70%)`;
  const border = useMotionTemplate`radial-gradient(${radius}px circle at ${mouseX}px ${mouseY}px, hsl(var(--primary) / 0.6), transparent 70%)`;

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border bg-card p-6",
        className,
      )}
    >
      {/* Border highlight — masked so only the 1px edge shows the glow. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: border,
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          padding: 1,
        }}
      />
      {/* Soft interior glow. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
