'use client'

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowRight } from "lucide-react"
import { EFFECTS, CATEGORIES } from "@/lib/effects"

gsap.registerPlugin(ScrollTrigger)

const EFFECT_COUNT = EFFECTS.length
const CATEGORY_COUNT = CATEGORIES.filter((c) => c.id !== "All").length

const PANELS = [
  {
    n: "01",
    title: "ScrollTrigger",
    body: "Pin, scrub, and trigger animations as elements enter the viewport.",
    accent: "var(--accent-emerald)",
  },
  {
    n: "02",
    title: "Timelines",
    body: "Chain tweens into sequences with precise overlapping control.",
    accent: "var(--accent-amber)",
  },
  {
    n: "03",
    title: "SplitText & Flip",
    body: "Split text into chars, words, lines. Animate layout changes with FLIP.",
    accent: "var(--accent-rose)",
  },
  {
    n: "04",
    title: "MorphSVG & DrawSVG",
    body: "Morph between SVG shapes. Draw strokes with pixel-perfect precision.",
    accent: "var(--accent-violet)",
  },
  {
    n: "05",
    title: "Draggable",
    body: "Drag, throw, and snap elements with inertia physics built in.",
    accent: "var(--accent-emerald)",
  },
]

/**
 * Full-bleed pinned horizontal showcase: the section pins while the panel
 * track translates horizontally, scrubbed to vertical scroll progress.
 */
export function PinnedShowcase() {
  const root = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return

    const track = el.querySelector(".p-track") as HTMLElement
    const panels = gsap.utils.toArray<HTMLElement>(".p-panel")
    const progress = el.querySelector(".p-progress") as HTMLElement

    const getDistance = () => track.scrollWidth - window.innerWidth

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => "+=" + getDistance(),
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      tl.to(track, {
        x: () => -getDistance(),
        ease: "none",
      })
        .to(
          progress,
          {
            scaleX: 1,
            ease: "none",
          },
          0
        )

      // Entrance animation for the first panel's content (fires on load)
      gsap.from(el.querySelectorAll(".p-intro-anim"), {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.2,
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="relative h-screen w-full overflow-hidden bg-background">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-50" />
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />

      {/* Heading (fixed within the pinned section) */}
      <div className="pointer-events-none absolute left-0 top-0 z-20 w-full px-6 pt-10 sm:px-12 sm:pt-14">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent-emerald)]" />
              Scroll to explore
            </div>
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              The full <span className="text-gradient">GSAP</span> toolkit
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground sm:flex">
              <span>Keep scrolling</span>
              <ArrowRight className="h-3.5 w-3.5 animate-pulse" />
            </div>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("library")
                if (el) {
                  const top = el.getBoundingClientRect().top + window.scrollY - 64
                  window.scrollTo({ top, behavior: "smooth" })
                }
              }}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-foreground backdrop-blur-sm transition-all hover:scale-105 hover:bg-card"
              aria-label="Skip to the library"
            >
              Skip to library
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 z-20 h-[3px] w-full bg-muted/40">
        <div
          className="p-progress h-full origin-left"
          style={{
            transform: "scaleX(0)",
            background:
              "linear-gradient(90deg, var(--accent-emerald), var(--accent-amber), var(--accent-rose), var(--accent-violet))",
          }}
        />
      </div>

      {/* Horizontal track */}
      <div className="p-track flex h-full items-center" style={{ willChange: "transform" }}>
        {/* Intro panel */}
        <div className="p-panel flex h-full w-screen shrink-0 items-center justify-center px-6">
          <div className="max-w-lg text-center">
            <div className="p-intro-anim text-6xl font-black tracking-tight text-gradient sm:text-8xl">
              {EFFECT_COUNT}
            </div>
            <p className="p-intro-anim mt-3 text-base text-muted-foreground sm:text-lg">
              hand-crafted effects across {CATEGORY_COUNT} categories — from basic tweens to
              SplitText, Flip, MorphSVG, DrawSVG and Draggable.
            </p>
          </div>
        </div>

        {/* Feature panels */}
        {PANELS.map((p) => (
          <div
            key={p.n}
            className="p-panel flex h-full w-screen shrink-0 items-center justify-center px-6"
          >
            <div
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border/60 bg-card/80 p-8 shadow-2xl backdrop-blur-sm sm:max-w-lg"
              style={{ boxShadow: `0 24px 80px -20px color-mix(in oklch, ${p.accent} 40%, transparent)` }}
            >
              <div
                className="absolute -right-8 -top-8 text-[10rem] font-black leading-none opacity-10"
                style={{ color: p.accent }}
              >
                {p.n}
              </div>
              <div
                className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-black"
                style={{ background: p.accent, color: "oklch(0.16 0.012 260)" }}
              >
                {p.n}
              </div>
              <h3 className="text-2xl font-black tracking-tight sm:text-3xl">
                {p.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {p.body}
              </p>
              <div
                className="mt-6 h-1 w-16 rounded-full"
                style={{ background: p.accent }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
