"use client"

import { useState, useEffect, useMemo } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export type CurtainType =
  | "doors"
  | "fade"
  | "wipe"
  | "clipWipe"
  | "iris"
  | "pixels"
  | "blinds"
  | "shutter"
  | "staggerWipe"

interface CurtainTransitionProps {
  /** When true, the transition overlay covers the content. */
  isCovered: boolean
  children?: React.ReactNode
  className?: string
  color?: string
  type?: CurtainType
  revealType?: CurtainType
}

export function CurtainTransition({
  isCovered,
  children,
  className,
  color = "#000",
  type = "doors",
  revealType,
}: CurtainTransitionProps) {
  const [triggerCount, setTriggerCount] = useState(0)
  const [currentType, setCurrentType] = useState<CurtainType>(type)

  // Track phase transitions to remount/reset positions correctly
  useEffect(() => {
    if (isCovered) {
      setTriggerCount((prev) => prev + 1)
      setCurrentType(type)
    } else {
      setCurrentType(revealType || type)
    }
  }, [isCovered, type, revealType])

  // Random delays for pixel grids (memoized per mount cycle of triggerCount)
  const randomDelays = useMemo(() => {
    return Array.from({ length: 100 }).map(() => Math.random() * 0.3)
  }, [triggerCount])

  const renderCurtain = () => {
    switch (currentType) {
      case "fade":
        return (
          <motion.div
            key={`fade-${triggerCount}`}
            className="pointer-events-none absolute inset-0 z-50"
            style={{ backgroundColor: color }}
            initial={{ opacity: 0 }}
            animate={{ opacity: isCovered ? 1 : 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
          />
        )

      case "wipe":
        return (
          <motion.div
            key={`wipe-${triggerCount}`}
            className="pointer-events-none absolute inset-0 z-50"
            style={{ backgroundColor: color }}
            initial={{ x: "-100%" }}
            animate={{ x: isCovered ? "0%" : "100%" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          />
        )

      case "clipWipe":
        return (
          <motion.div
            key={`clipWipe-${triggerCount}`}
            className="pointer-events-none absolute inset-0 z-50"
            style={{ backgroundColor: color }}
            initial={{ clipPath: "polygon(-20% 0%, -20% 0%, 0% 100%, 0% 100%)" }}
            animate={{ 
              clipPath: isCovered 
                ? "polygon(-20% 0%, 120% 0%, 100% 100%, -20% 100%)" 
                : "polygon(120% 0%, 120% 0%, 100% 100%, 100% 100%)"
            }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          />
        )

      case "iris":
        return (
          <motion.div
            key={`iris-${triggerCount}`}
            className="pointer-events-none absolute inset-0 z-50"
            style={{ backgroundColor: color }}
            initial={{ clipPath: "circle(0% at 50% 50%)" }}
            animate={{ 
              clipPath: isCovered 
                ? "circle(150% at 50% 50%)" 
                : "circle(0% at 50% 50%)"
            }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          />
        )

      case "pixels":
        return (
          <div
            key={`pixels-${triggerCount}`}
            className="pointer-events-none absolute inset-0 z-50 grid"
            style={{
              gridTemplateColumns: "repeat(10, 1fr)",
              gridTemplateRows: "repeat(10, 1fr)",
            }}
          >
            {Array.from({ length: 100 }).map((_, i) => (
              <motion.div
                key={i}
                className="w-full h-full"
                style={{ backgroundColor: color, originX: 0.5, originY: 0.5 }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ 
                  scale: isCovered ? 1.05 : 0, 
                  opacity: isCovered ? 1 : 0 
                }}
                transition={{ 
                  duration: 0.4, 
                  delay: randomDelays[i], 
                  ease: "easeInOut" 
                }}
              />
            ))}
          </div>
        )

      case "blinds":
        return (
          <div
            key={`blinds-${triggerCount}`}
            className="pointer-events-none absolute inset-0 z-50 flex"
          >
            {Array.from({ length: 10 }).map((_, i) => (
              <motion.div
                key={i}
                className="h-full flex-1"
                style={{ backgroundColor: color, originX: 0 }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isCovered ? 1.02 : 0 }}
                transition={{ 
                  duration: 0.5, 
                  delay: isCovered ? i * 0.04 : (9 - i) * 0.03, 
                  ease: "easeInOut" 
                }}
              />
            ))}
          </div>
        )

      case "shutter":
        return (
          <div key={`shutter-${triggerCount}`} className="pointer-events-none absolute inset-0 z-50">
            <motion.div
              className="absolute top-0 left-0 w-full h-[50.5%]"
              style={{ backgroundColor: color }}
              initial={{ y: "-100%" }}
              animate={{ y: isCovered ? "0%" : "-100%" }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            />
            <motion.div
              className="absolute bottom-0 left-0 w-full h-[50.5%]"
              style={{ backgroundColor: color }}
              initial={{ y: "100%" }}
              animate={{ y: isCovered ? "0%" : "100%" }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            />
            <motion.div
              className="absolute top-0 left-0 w-[50.5%] h-full"
              style={{ backgroundColor: color }}
              initial={{ x: "-100%" }}
              animate={{ x: isCovered ? "0%" : "-100%" }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            />
            <motion.div
              className="absolute top-0 right-0 w-[50.5%] h-full"
              style={{ backgroundColor: color }}
              initial={{ x: "100%" }}
              animate={{ x: isCovered ? "0%" : "100%" }}
              transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            />
          </div>
        )

      case "staggerWipe":
        return (
          <div
            key={`staggerWipe-${triggerCount}`}
            className="pointer-events-none absolute inset-0 z-50 flex"
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <motion.div
                key={i}
                className="h-full flex-1"
                style={{ backgroundColor: color }}
                initial={{ x: "-100%", opacity: 0 }}
                animate={{ 
                  x: isCovered ? "0%" : "100%",
                  opacity: isCovered ? 1 : 0
                }}
                transition={{ 
                  duration: 0.6, 
                  delay: isCovered ? i * 0.08 : (4 - i) * 0.06, 
                  ease: [0.76, 0, 0.24, 1] 
                }}
              />
            ))}
          </div>
        )

      case "doors":
      default:
        return (
          <div key={`doors-${triggerCount}`} className="pointer-events-none absolute inset-0 z-50">
            <motion.div
              className="absolute bottom-0 left-0 top-0 w-[50.5%]"
              style={{ backgroundColor: color }}
              initial={{ x: "-100%" }}
              animate={{ x: isCovered ? "0%" : "-100%" }}
              transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            />
            <motion.div
              className="absolute bottom-0 right-0 top-0 w-[50.5%]"
              style={{ backgroundColor: color }}
              initial={{ x: "100%" }}
              animate={{ x: isCovered ? "0%" : "100%" }}
              transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            />
          </div>
        )
    }
  }

  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {children}
      {renderCurtain()}
    </div>
  )
}

export function useCurtains() {
  const [isCovered, setIsCovered] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const trigger = (changeState: () => void, duration = 800) => {
    setIsPending(true)
    setIsCovered(true)
    setTimeout(() => {
      changeState()
      setIsCovered(false)
      setTimeout(() => {
        setIsPending(false)
      }, duration)
    }, duration)
  }

  return { isCovered, isPending, trigger }
}
