'use client'

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { MotionPathPlugin } from "gsap/MotionPathPlugin"
import { useDemo, type DemoProps } from "./shared"

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin)

/* ---------- Text Scramble ---------- */
export function TextScrambleDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const el = root.querySelector(".scramble") as HTMLElement
    const final = "SCRAMBLE"
    const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*"
    const proxy = { p: 0 }
    gsap.set(el, { textContent: "" })
    gsap.to(proxy, {
      p: 1,
      duration: 1.4,
      ease: "power2.out",
      onUpdate: () => {
        const revealed = Math.floor(proxy.p * final.length)
        let out = ""
        for (let i = 0; i < final.length; i++) {
          out += i < revealed ? final[i] : pool[Math.floor(Math.random() * pool.length)]
        }
        el.textContent = out
      },
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <span className="scramble font-mono text-3xl font-black tracking-[0.15em] text-[var(--accent-emerald)] sm:text-4xl" style={{ textShadow: "0 0 18px rgba(16,185,129,0.4)" }} />
    </div>
  )
}

/* ---------- Hover Swipe Reveal ---------- */
export function HoverSwipeRevealDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".swipe-card"), {
      scale: 0.92,
      opacity: 0,
      duration: 0.6,
      ease: "power3.out",
    })
  })

  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const layer = el.querySelector(".swipe") as HTMLElement
    const onEnter = () => gsap.to(layer, { xPercent: 100, duration: 0.5, ease: "power3.out" })
    const onLeave = () => gsap.to(layer, { xPercent: 0, duration: 0.5, ease: "power3.out" })
    el.addEventListener("mouseenter", onEnter)
    el.addEventListener("mouseleave", onLeave)
    return () => {
      el.removeEventListener("mouseenter", onEnter)
      el.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <div ref={ref} className="swipe-card relative h-28 w-52 overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
        <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-muted-foreground">
          Hover to reveal
        </div>
        <div
          className="swipe absolute inset-0 flex items-center justify-center -translate-x-full text-sm font-bold"
          style={{ background: "linear-gradient(120deg, var(--accent-emerald), var(--accent-amber))", color: "oklch(0.16 0.012 260)" }}
        >
          Revealed!
        </div>
      </div>
    </div>
  )
}

/* ---------- Scroll Pinned / Scrubbed Reveal ---------- */
export function ScrollPinnedRevealDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".reveal-line"), {
      opacity: 0.12,
      y: 26,
      ease: "none",
      stagger: 0.3,
      scrollTrigger: {
        trigger: root,
        start: "top 80%",
        end: "bottom 55%",
        scrub: true,
      },
    })
  })

  const lines = ["Scroll drives", "the story,", "line by line."]
  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center gap-1 bg-mesh px-6 text-center">
      {lines.map((l, i) => (
        <div
          key={i}
          className="reveal-line text-2xl font-black tracking-tight text-foreground sm:text-3xl"
        >
          {l}
        </div>
      ))}
    </div>
  )
}

/* ---------- Timeline + Progress ---------- */
export function TimelineProgressDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const tl = gsap.timeline()
    tl.to(root.querySelectorAll(".step"), {
      backgroundColor: "var(--accent-emerald)",
      color: "oklch(0.16 0.012 260)",
      borderColor: "var(--accent-emerald)",
      duration: 0.5,
      stagger: 0.5,
      ease: "power2.out",
    })
    // Sync a progress bar to the same total duration
    tl.to(
      root.querySelector(".progress-bar"),
      { scaleX: 1, duration: tl.duration(), ease: "none" },
      0
    )
    tl.to(
      root.querySelector(".progress-pct"),
      { textContent: 100, duration: tl.duration(), snap: { textContent: 1 }, ease: "none" },
      0
    )
  })

  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center gap-4 bg-grid px-6">
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="step flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-xs font-bold text-muted-foreground"
          >
            {n}
          </div>
        ))}
      </div>
      <div className="h-1.5 w-48 overflow-hidden rounded-full bg-muted">
        <div className="progress-bar h-full origin-left rounded-full bg-[var(--accent-emerald)]" style={{ transform: "scaleX(0)" }} />
      </div>
      <div className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
        <span className="progress-pct">0</span>
        <span>%</span>
      </div>
    </div>
  )
}

/* ---------- SVG Pulse Rings ---------- */
export function SvgPulseRingsDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const tl = gsap.timeline({ repeat: -1 })
    root.querySelectorAll<HTMLElement>(".ring").forEach((ring, i) => {
      tl.fromTo(
        ring,
        { scale: 0, opacity: 0.7 },
        { scale: 1, opacity: 0, duration: 1.8, ease: "power2.out" },
        i * 0.6
      )
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="relative h-32 w-32">
        <div className="ring absolute inset-0 rounded-full border-2 border-[var(--accent-rose)]" />
        <div className="ring absolute inset-0 rounded-full border-2 border-[var(--accent-amber)]" />
        <div className="ring absolute inset-0 rounded-full border-2 border-[var(--accent-emerald)]" />
        <div className="absolute inset-0 m-auto flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-rose)] shadow-[0_0_18px_rgba(244,63,94,0.7)]" />
      </div>
    </div>
  )
}

/* ---------- 3D Book Open ---------- */
export function ThreeDBookFlipDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".book"), {
      rotateY: -90,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      transformPerspective: 1000,
    })
  })

  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const book = ref.current
    if (!book) return
    const cover = book.querySelector(".cover") as HTMLElement
    const onEnter = () =>
      gsap.to(cover, {
        rotateY: -160,
        duration: 0.7,
        ease: "power3.inOut",
        transformOrigin: "left center",
        transformPerspective: 1000,
      })
    const onLeave = () =>
      gsap.to(cover, {
        rotateY: 0,
        duration: 0.7,
        ease: "power3.inOut",
        transformOrigin: "left center",
        transformPerspective: 1000,
      })
    book.addEventListener("mouseenter", onEnter)
    book.addEventListener("mouseleave", onLeave)
    return () => {
      book.removeEventListener("mouseenter", onEnter)
      book.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid" style={{ perspective: 1000 }}>
      <div ref={ref} className="book relative h-36 w-28" style={{ transformStyle: "preserve-3d" }}>
        {/* Page beneath */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-r-lg rounded-l-sm border border-border bg-card p-2 text-center shadow-inner"
        >
          <div className="text-2xl">📖</div>
          <div className="mt-1 text-[10px] font-semibold text-muted-foreground">Page</div>
        </div>
        {/* Cover */}
        <div
          className="cover absolute inset-0 origin-left flex flex-col items-center justify-center rounded-r-lg rounded-l-sm border border-[var(--accent-violet)]/50 p-2 text-center shadow-xl"
          style={{
            transformStyle: "preserve-3d",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            background: "linear-gradient(135deg, var(--accent-violet), var(--accent-rose))",
            color: "oklch(0.16 0.012 260)",
          }}
        >
          <div className="text-2xl">📕</div>
          <div className="mt-1 text-[10px] font-bold">Hover to open</div>
        </div>
      </div>
    </div>
  )
}

/* ---------- Motion Path Bezier Figure-8 ---------- */
export function MotionPathBezierDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.to(root.querySelector(".bezier-dot"), {
      motionPath: {
        path: [
          { x: 0, y: 0 },
          { x: 70, y: -45 },
          { x: 140, y: 0 },
          { x: 70, y: 45 },
          { x: 0, y: 0 },
        ],
        curviness: 2,
        autoRotate: true,
      },
      duration: 4,
      ease: "none",
      repeat: -1,
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="relative h-32 w-52">
        {/* Faint guide */}
        <svg viewBox="0 0 160 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
          <path
            d="M10,50 C50,5 110,5 150,50 C110,95 50,95 10,50 Z"
            fill="none"
            stroke="var(--accent-violet)"
            strokeWidth="1"
            strokeDasharray="3 4"
            opacity="0.35"
          />
        </svg>
        <div className="bezier-dot absolute left-[10px] top-1/2 -translate-y-1/2">
          <div
            className="h-4 w-4 rounded-full"
            style={{ background: "var(--accent-amber)", boxShadow: "0 0 14px rgba(245,158,11,0.85)" }}
          />
        </div>
      </div>
    </div>
  )
}
