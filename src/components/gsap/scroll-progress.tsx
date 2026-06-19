'use client'

import { useEffect, useRef } from "react"
import gsap from "gsap"

/**
 * A slim gradient bar fixed to the very top of the viewport that fills in
 * proportion to the page scroll position. Uses GSAP for a smoothed tween.
 */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const update = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - doc.clientHeight
      const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0
      gsap.to(el, { scaleX: p, duration: 0.18, ease: "power2.out", overwrite: true })
    }

    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed left-0 top-0 z-[60] h-[3px] w-full origin-left"
      style={{
        transform: "scaleX(0)",
        background:
          "linear-gradient(90deg, var(--accent-emerald), var(--accent-amber) 45%, var(--accent-rose) 80%, var(--accent-violet))",
        boxShadow: "0 0 12px color-mix(in oklch, var(--accent-emerald) 60%, transparent)",
      }}
    />
  )
}
