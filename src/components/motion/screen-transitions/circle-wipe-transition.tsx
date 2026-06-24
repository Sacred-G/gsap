"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface CircleWipeTransitionProps {
  /** When true, the transition overlay covers the content with an expanding circle. */
  isCovered: boolean
  children?: React.ReactNode
  className?: string
  color?: string
}

export function CircleWipeTransition({
  isCovered,
  children,
  className,
  color = "#000",
}: CircleWipeTransitionProps) {
  // 150% radius ensures the circle covers the corners of a rectangular container
  const clipPathMap = {
    covered: "circle(150% at 50% 50%)",
    revealed: "circle(0% at 50% 50%)",
  }

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {children}

      <motion.div
        className="pointer-events-none absolute inset-0 z-50"
        style={{ backgroundColor: color }}
        initial={false}
        animate={{
          clipPath: isCovered ? clipPathMap.covered : clipPathMap.revealed,
        }}
        transition={{
          duration: 0.8,
          ease: [0.76, 0, 0.24, 1], // easeInOut quint-like
        }}
      />
    </div>
  )
}
