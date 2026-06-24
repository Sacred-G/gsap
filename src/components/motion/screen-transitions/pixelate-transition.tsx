"use client"

import { motion } from "framer-motion"
import { useMemo } from "react"
import { cn } from "@/lib/utils"

interface PixelateTransitionProps {
  /** When true, the transition overlay scales up/covers. When false, it reveals the content. */
  isCovered: boolean
  children?: React.ReactNode
  gridSize?: number
  className?: string
  color?: string
}

export function PixelateTransition({
  isCovered,
  children,
  gridSize = 10,
  className,
  color = "#000",
}: PixelateTransitionProps) {
  // Generate block indices
  const blocks = useMemo(
    () => Array.from({ length: gridSize * gridSize }).map((_, i) => i),
    [gridSize]
  )

  // Randomize the animation delay for each block
  const randomDelay = useMemo(() => {
    return blocks.map(() => Math.random() * 0.4)
  }, [blocks])

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {children}

      <div
        className="pointer-events-none absolute inset-0 z-50 grid"
        style={{
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gridTemplateRows: `repeat(${gridSize}, 1fr)`,
        }}
      >
        {blocks.map((i) => (
          <motion.div
            key={i}
            className="w-full h-full"
            style={{ backgroundColor: color, originX: 0.5, originY: 0.5 }}
            initial={false}
            animate={{
              scale: isCovered ? 1.05 : 0,
              opacity: isCovered ? 1 : 0,
            }}
            transition={{
              duration: 0.5,
              delay: randomDelay[i],
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  )
}
