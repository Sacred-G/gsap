'use client'

import { useEffect, useRef } from "react"
import Link from "next/link"
import gsap from "gsap"
import { Sparkles, ArrowDown, Copy, Zap } from "lucide-react"

const STATS = [
  { value: "70+", label: "GSAP Effects" },
  { value: "9", label: "Categories" },
  { value: "Monaco", label: "Live Playground" },
  { value: "Labs", label: "Easing & Physics" },
]

export function Hero() {
  const scope = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const ctx = gsap.context((self) => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } })
      tl.from(".h-badge", { y: 20, opacity: 0, duration: 0.6 })
        .from(".h-char", { yPercent: 120, opacity: 0, duration: 0.9, stagger: 0.04, ease: "power4.out" }, "-=0.2")
        .from(".h-sub", { y: 20, opacity: 0, duration: 0.7 }, "-=0.4")
        .from(".h-cta", { y: 20, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.3")
        .from(".h-stat", { y: 20, opacity: 0, duration: 0.5, stagger: 0.08 }, "-=0.2")
    }, scope)
    return () => ctx.revert()
  }, [])

  const title = "GSAP Effect Library"

  return (
    <section ref={scope} className="relative overflow-hidden">
      {/* Background layers */}
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-90" />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-[var(--accent-emerald)]/20 blur-[120px]" />

      <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-28">
        <div className="h-badge mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-border/80 bg-card/60 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm">
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
          Live demos + copyable code, powered by GreenSock
        </div>

        <h1 className="mx-auto max-w-4xl text-center text-5xl font-black leading-[1.05] tracking-tight text-foreground sm:text-7xl">
          <span className="block overflow-hidden">
            {title.split("").map((c, i) => (
              <span key={i} className="h-char inline-block">
                {c === " " ? "\u00A0" : c}
              </span>
            ))}
          </span>
          <span className="block overflow-hidden">
            <span className="h-char inline-block text-gradient">in motion.</span>
          </span>
        </h1>

        <p className="h-sub mx-auto mt-6 max-w-2xl text-center text-base leading-relaxed text-muted-foreground sm:text-lg">
          A curated, production-ready collection of GSAP animation effects. Every demo runs live in
          your browser — click <span className="font-semibold text-foreground">View code</span> to
          copy the exact snippet that powers it.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href="#library"
            className="h-cta group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-all hover:scale-[1.03] hover:shadow-[0_4px_20px_rgba(255,255,255,0.08)]"
          >
            <Zap className="h-4 w-4 fill-current" />
            Explore Components
          </a>
          <Link
            href="/playground"
            className="h-cta inline-flex items-center gap-2 rounded-full border border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan)]/10 px-6 py-3 text-sm font-bold text-[var(--accent-cyan)] hover:text-cyan-300 backdrop-blur-sm transition-all hover:scale-[1.03] hover:bg-[var(--accent-cyan)]/25 shadow-[0_0_20px_rgba(6,182,212,0.12)]"
          >
            <Sparkles className="h-4 w-4" />
            Try Live Playground
          </Link>
        </div>

        {/* Stats */}
        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="h-stat rounded-2xl border border-border/60 bg-card/50 p-4 text-center backdrop-blur-sm"
            >
              <div className="text-3xl font-black tracking-tight text-gradient">{s.value}</div>
              <div className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <ArrowDown className="h-5 w-5 animate-bounce text-muted-foreground" />
        </div>
      </div>

      {/* Marquee */}
      <div className="relative border-y border-border/60 bg-card/40 py-3 backdrop-blur-sm">
        <div className="mask-fade-x flex overflow-hidden">
          <div className="animate-marquee flex shrink-0 items-center gap-8 whitespace-nowrap pr-8">
            {MARQUEE_ITEMS.concat(MARQUEE_ITEMS).map((m, i) => (
              <span key={i} className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const MARQUEE_ITEMS = [
  "ScrollTrigger",
  "Timelines",
  "MotionPathPlugin",
  "Stagger & Easing",
  "Interactive Monaco Playground",
  "SVG Path Drawing",
  "3D CSS Snake",
  "Parallax Scroll",
  "Framer Motion Transitions",
  "3D Carousel Ring",
  "Cubic Bezier Easing",
  "Spring Physics Simulation",
]
