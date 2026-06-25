'use client'

import { useEffect, useRef } from "react"
import Link from "next/link"
import gsap from "gsap"
import { Sparkles, ArrowDown, Zap, Code2, Play, ShieldCheck } from "lucide-react"
import { CATEGORIES, EFFECTS } from "@/lib/effects"

const STATS = [
  { value: `${EFFECTS.length}+`, label: "Production effects" },
  { value: `${CATEGORIES.filter((c) => c.id !== "All").length}`, label: "Motion categories" },
  { value: "Live", label: "Browser previews" },
  { value: "Copy", label: "Ready snippets" },
]

const PREVIEW_ITEMS = ["ScrollTrigger", "SplitText", "Flip", "DrawSVG", "Observer", "CustomEase"]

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
    <section ref={scope} className="relative isolate overflow-hidden border-b border-border/70">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_10%,color-mix(in_oklch,var(--accent-emerald)_24%,transparent),transparent_32%),radial-gradient(circle_at_88%_18%,color-mix(in_oklch,var(--accent-cyan)_18%,transparent),transparent_30%),linear-gradient(180deg,color-mix(in_oklch,var(--card)_82%,transparent),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.18]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[72rem] -translate-x-1/2 bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 pb-16 pt-16 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-24">
        <div>
          <div className="h-badge mb-7 inline-flex w-fit items-center gap-2 rounded-full border border-border/80 bg-card/75 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm backdrop-blur-xl">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-emerald)]/15 text-[var(--accent-emerald)]">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
            Curated GSAP patterns for production teams
          </div>

          <h1 className="max-w-5xl text-5xl font-black leading-[0.96] tracking-[-0.055em] text-foreground sm:text-7xl lg:text-8xl">
            <span className="block overflow-hidden pb-2">
              {title.split("").map((c, i) => (
                <span key={i} className="h-char inline-block">
                  {c === " " ? "\u00A0" : c}
                </span>
              ))}
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="h-char inline-block text-gradient">for polished UI.</span>
            </span>
          </h1>

          <p className="h-sub mt-7 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            A professional reference library of live GSAP interactions, scroll systems, SVG effects,
            and motion primitives. Preview every pattern, inspect the code, and ship the exact snippet
            without rebuilding the demo from scratch.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <a
              href="#library"
              className="h-cta group inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-bold text-background shadow-[0_16px_40px_-18px_var(--foreground)] transition-all hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-22px_var(--foreground)]"
            >
              <Zap className="h-4 w-4 fill-current" />
              Explore library
            </a>
            <Link
              href="/chat"
              className="h-cta inline-flex items-center gap-2 rounded-full border border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan)]/10 px-6 py-3 text-sm font-bold text-[var(--accent-cyan)] shadow-[0_18px_50px_-28px_var(--accent-cyan)] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-[var(--accent-cyan)]/18"
            >
              <Sparkles className="h-4 w-4" />
              Remix with AI
            </Link>
          </div>

          <div className="mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="h-stat rounded-2xl border border-border/70 bg-card/70 p-4 shadow-sm backdrop-blur-xl"
              >
                <div className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">{s.value}</div>
                <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-sub relative mx-auto w-full max-w-[34rem] lg:mx-0">
          <div className="absolute -inset-6 rounded-[2.5rem] bg-[var(--accent-emerald)]/10 blur-3xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-border/80 bg-card/80 p-3 shadow-2xl shadow-black/10 backdrop-blur-xl dark:shadow-black/40">
            <div className="rounded-[1.45rem] border border-border/70 bg-background/70 p-4">
              <div className="flex items-center justify-between border-b border-border/70 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-rose)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-amber)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-emerald)]" />
                </div>
                <span className="rounded-full border border-border/70 bg-card px-2.5 py-1 font-mono text-[10px] text-muted-foreground">
                  motion-system.tsx
                </span>
              </div>
              <div className="grid gap-3 py-4 sm:grid-cols-2">
                {PREVIEW_ITEMS.map((item, index) => (
                  <div key={item} className="rounded-2xl border border-border/70 bg-card/70 p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-mono text-[10px] text-muted-foreground">0{index + 1}</span>
                      <span className="h-1.5 w-8 rounded-full bg-gradient-to-r from-[var(--accent-emerald)] to-[var(--accent-cyan)]" />
                    </div>
                    <div className="text-sm font-bold tracking-tight">{item}</div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-foreground" style={{ width: `${42 + index * 8}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-border/70 bg-foreground p-3 text-background">
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Play className="h-4 w-4 fill-current" />
                  Live previews included
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Code2 className="h-4 w-4" />
                  Copy code
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="hidden justify-center lg:col-span-2 lg:flex">
          <ArrowDown className="h-5 w-5 animate-bounce text-muted-foreground" />
        </div>
      </div>

      {/* Marquee */}
      <div className="relative border-y border-border/70 bg-card/70 py-3 backdrop-blur-xl">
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
