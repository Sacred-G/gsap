'use client'

import { useRef, useEffect } from "react"
import { motion, useInView } from "motion/react"
import gsap from "gsap"

export default function ScrollingSplitText() {
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLHeadingElement>(null)
  const paragraphRef = useRef<HTMLParagraphElement>(null)
  const inView = useInView(containerRef, { once: false, amount: 0.3 })

  const text = "HYBRID ANIMATION SYSTEM"
  const paragraph = "Framer Motion coordinates high-level React UI state orchestration and DOM transitions, while GSAP drives complex micro-interactions, particle bursts, and sub-pixel SVG warping at a fluid 60fps."

  useEffect(() => {
    if (!textRef.current || !paragraphRef.current) return

    const titleSpans = textRef.current.querySelectorAll(".char")
    const words = paragraphRef.current.querySelectorAll(".word")

    if (inView) {
      // Animate title characters
      gsap.killTweensOf(titleSpans)
      gsap.fromTo(
        titleSpans,
        { opacity: 0, y: 30, rotateX: -60, skewX: 15 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          skewX: 0,
          duration: 0.8,
          stagger: 0.03,
          ease: "back.out(2)",
          overwrite: "auto",
        }
      )

      // Animate paragraph words
      gsap.killTweensOf(words)
      gsap.fromTo(
        words,
        { opacity: 0, y: 15, filter: "blur(2px)" },
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.6,
          stagger: 0.015,
          ease: "power2.out",
          delay: 0.3,
          overwrite: "auto",
        }
      )
    } else {
      // Reset state
      gsap.set(titleSpans, { opacity: 0, y: 30, rotateX: -60, skewX: 15 })
      gsap.set(words, { opacity: 0, y: 15, filter: "blur(2px)" })
    }
  }, [inView])

  return (
    <div className="w-full max-w-lg p-1 bg-gradient-to-tr from-white/5 to-white/10 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden backdrop-blur-xl">
      <div className="absolute inset-0 bg-zinc-950/20 z-0" />
      <motion.div
        ref={containerRef}
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 40, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 100, damping: 15, mass: 1 }}
        className="relative z-10 p-6 md:p-8 flex flex-col gap-4 text-left"
      >
        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-rose)] animate-pulse" />
          Framer Motion Container + GSAP Split-Text
        </span>

        <h3 ref={textRef} className="text-xl md:text-2xl font-black text-white leading-tight flex flex-wrap gap-x-1 uppercase tracking-tight perspective-[600px]">
          {text.split(" ").map((word, wordIdx) => (
            <span key={wordIdx} className="inline-flex overflow-hidden">
              {word.split("").map((char, charIdx) => (
                <span key={charIdx} className="char inline-block origin-bottom">
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h3>

        <p ref={paragraphRef} className="text-xs md:text-sm text-zinc-400 font-medium leading-relaxed flex flex-wrap gap-x-1 gap-y-0.5">
          {paragraph.split(" ").map((word, idx) => (
            <span key={idx} className="word inline-block">
              {word}
            </span>
          ))}
        </p>

        <div className="h-px bg-white/5 w-full my-1" />
        <div className="text-[10px] text-zinc-600 font-mono">
          * Scroll out and back in to replay trigger
        </div>
      </motion.div>
    </div>
  )
}
