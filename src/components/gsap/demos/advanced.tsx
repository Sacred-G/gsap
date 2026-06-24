'use client'

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { SplitText } from "gsap/SplitText"
import { Flip } from "gsap/Flip"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin"
import { Draggable } from "gsap/Draggable"
import { InertiaPlugin } from "gsap/InertiaPlugin"
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin"
import { Observer } from "gsap/Observer"
import { CustomEase } from "gsap/CustomEase"
import { CustomWiggle } from "gsap/CustomWiggle"
import { ScrollSmoother } from "gsap/ScrollSmoother"
import { cn } from "@/lib/utils"
import { useDemo, type DemoProps } from "./shared"

gsap.registerPlugin(
  SplitText,
  Flip,
  ScrollTrigger,
  DrawSVGPlugin,
  MorphSVGPlugin,
  Draggable,
  InertiaPlugin,
  ScrambleTextPlugin,
  Observer,
  CustomEase,
  CustomWiggle,
  ScrollSmoother
)

/* ------------------------------------------------------------------ */
/* 1. SplitText Word Reveal                                            */
/* ------------------------------------------------------------------ */
export function SplitTextWordRevealDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const headline = root.querySelector(".headline") as HTMLElement
    // Revert any previous split before re-splitting (safe for replays)
    headline.innerHTML = "Motion in detail."
    const split = new SplitText(headline, { type: "words", wordsClass: "word" })
    gsap.set(split.words, { display: "inline-block" })
    gsap.from(split.words, {
      yPercent: 120,
      opacity: 0,
      duration: 0.7,
      ease: "power3.out",
      stagger: 0.08,
      onComplete: () => {
        // animate on load; ScrollTrigger not used in the card (no scroll room)
      },
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh px-6">
      <div className="overflow-hidden">
        <h3 className="headline text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          Motion in detail.
        </h3>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 2. FLIP Layout Transition                                           */
/* ------------------------------------------------------------------ */
export function FlipLayoutTransitionDemo({ trigger }: DemoProps) {
  const [compact, setCompact] = useState(false)
  const scope = useDemo(trigger, (root) => {
    // Initial entrance, then auto-toggle the layout to demo FLIP
    gsap.from(root.querySelectorAll(".tile"), {
      scale: 0.6,
      opacity: 0,
      duration: 0.5,
      stagger: 0.05,
      ease: "back.out(1.7)",
      onComplete: () => {
        const state = Flip.getState(root.querySelectorAll(".tile"))
        setCompact(true)
        Flip.from(state, {
          targets: root.querySelectorAll(".tile"),
          duration: 0.7,
          ease: "power2.inOut",
          absolute: true,
          stagger: 0.04,
          onComplete: () => {
            // flip back after a beat
            const s2 = Flip.getState(root.querySelectorAll(".tile"))
            setCompact(false)
            Flip.from(s2, {
              targets: root.querySelectorAll(".tile"),
              duration: 0.7,
              ease: "power2.inOut",
              absolute: true,
              stagger: 0.04,
            })
          },
        })
      },
    })
  })

  const colors = ["var(--accent-emerald)", "var(--accent-amber)", "var(--accent-rose)", "var(--accent-violet)"]
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <div
        className={compact ? "grid grid-cols-4 gap-1.5" : "grid grid-cols-2 gap-3"}
        style={{ width: compact ? 200 : 180 }}
      >
        {colors.map((c, i) => (
          <div
            key={i}
            className="tile flex items-center justify-center rounded-xl text-xs font-black text-[oklch(0.16_0.012_260)]"
            style={{ background: c, height: compact ? 44 : 64, opacity: 0.9 }}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Pinned Stacked Cards (card-preview adapted: looping cover)      */
/* ------------------------------------------------------------------ */
export function PinnedStackedCardsDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const cards = gsap.utils.toArray<HTMLElement>(".stack-card")
    const tl = gsap.timeline({ repeat: -1 })
    cards.forEach((card, i) => {
      if (i === 0) {
        tl.set(card, { y: 0, scale: 1, opacity: 1, zIndex: i })
      } else {
        tl.fromTo(
          card,
          { y: "100%", scale: 1, opacity: 1, zIndex: i },
          { y: "0%", scale: 1, opacity: 1, duration: 1, ease: "power3.inOut" },
          i * 1.4
        )
        // scale down the card underneath
        tl.to(
          cards[i - 1],
          { scale: 0.92, duration: 1, ease: "power2.out" },
          i * 1.4
        )
      }
    })
    // Reset loop: send everything back
    tl.to({}, { duration: 1.2 })
    tl.to(cards, { y: "100%", opacity: 0, scale: 1, duration: 0.01 })
    tl.set(cards[0], { y: 0, scale: 1, opacity: 1 })
    tl.to(cards.slice(1), { y: "100%", opacity: 1, duration: 0.01 })
  })

  const data = [
    { label: "Chapter 01", color: "linear-gradient(135deg, var(--accent-emerald), var(--accent-amber))" },
    { label: "Chapter 02", color: "linear-gradient(135deg, var(--accent-amber), var(--accent-rose))" },
    { label: "Chapter 03", color: "linear-gradient(135deg, var(--accent-rose), var(--accent-violet))" },
  ]
  return (
    <div ref={scope} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh">
      <div className="relative h-40 w-60">
        {data.map((d, i) => (
          <div
            key={i}
            className="stack-card absolute inset-0 flex items-center justify-center rounded-2xl border border-border/40 shadow-2xl"
            style={{ background: d.color, zIndex: i }}
          >
            <div className="text-center text-[oklch(0.16_0.012_260)]">
              <div className="text-[10px] font-bold uppercase tracking-widest opacity-70">Stack</div>
              <div className="text-xl font-black">{d.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Seamless Infinite Loop                                          */
/* ------------------------------------------------------------------ */
export function SeamlessInfiniteLoopDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const track = root.querySelector(".loop-track") as HTMLElement
    // Remove any clones from a previous replay first (gsap.context.revert
    // restores transforms but NOT manually-appended DOM nodes).
    track.querySelectorAll(".loop-item[data-clone]").forEach((c) => c.remove())
    const originals = gsap.utils.toArray<HTMLElement>(".loop-item[data-original]")
    // Duplicate originals so the wrap is seamless
    originals.forEach((item) => {
      const clone = item.cloneNode(true) as HTMLElement
      clone.setAttribute("data-clone", "")
      clone.removeAttribute("data-original")
      track.appendChild(clone)
    })
    const totalWidth = track.scrollWidth / 2
    gsap.to(track, {
      x: -totalWidth,
      duration: 9,
      ease: "none",
      repeat: -1,
      modifiers: {
        x: gsap.utils.unitize((x) => gsap.utils.wrap(0, -totalWidth, parseFloat(x))),
      },
    })
  })

  const words = ["FLIP", "Split", "Scroll", "Morph", "Draw", "Drag", "Path", "Timeline"]
  return (
    <div ref={scope} className="flex h-full w-full items-center overflow-hidden bg-grid">
      <div className="loop-track flex gap-3 px-3" style={{ willChange: "transform" }}>
        {words.map((w, i) => (
          <div
            key={i}
            data-original
            className="loop-item flex shrink-0 items-center rounded-xl border border-border bg-card px-4 py-3 text-sm font-black tracking-tight text-foreground"
          >
            {w}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Cursor Follow Blob (gsap.quickTo)                               */
/* ------------------------------------------------------------------ */
export function CursorFollowBlobDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    // Entrance pulse on replay
    gsap.fromTo(
      root.querySelector(".blob"),
      { scale: 0.4 },
      { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" }
    )
  })

  // Persistent pointer-follow listener (survives replays, cleaned up properly).
  // scope.current is populated by the time this effect runs (refs attach first).
  useEffect(() => {
    const root = scope.current
    if (!root) return
    const blob = root.querySelector(".blob") as HTMLElement
    const xTo = gsap.quickTo(blob, "x", { duration: 0.6, ease: "power3" })
    const yTo = gsap.quickTo(blob, "y", { duration: 0.6, ease: "power3" })

    // Center the blob first
    const r = root.getBoundingClientRect()
    gsap.set(blob, { x: r.width / 2, y: r.height / 2, xPercent: -50, yPercent: -50 })

    // Auto-demo orbit until the user moves the pointer
    const cx = r.width / 2
    const cy = r.height / 2
    const autoTl = gsap.timeline({ repeat: -1 })
    autoTl
      .to(blob, { x: cx + 55, y: cy - 28, duration: 1.1, ease: "power1.inOut" })
      .to(blob, { x: cx - 55, y: cy + 28, duration: 1.1, ease: "power1.inOut" })
      .to(blob, { x: cx, y: cy, duration: 0.6, ease: "power1.inOut" })

    const wiggle = gsap.to(blob, {
      scale: 1.15,
      duration: 0.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    })

    let autoStopped = false
    const onMove = (e: PointerEvent) => {
      const rr = root.getBoundingClientRect()
      xTo(e.clientX - rr.left)
      yTo(e.clientY - rr.top)
      if (!autoStopped) {
        autoStopped = true
        autoTl.kill()
      }
    }
    root.addEventListener("pointermove", onMove)

    return () => {
      root.removeEventListener("pointermove", onMove)
      autoTl.kill()
      wiggle.kill()
    }
  }, [])

  return (
    <div ref={scope} className="relative h-full w-full cursor-crosshair overflow-hidden bg-mesh">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
        move your cursor
      </div>
      <div
        className="blob pointer-events-none absolute h-16 w-16 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 35%, var(--accent-amber), var(--accent-rose))",
          boxShadow: "0 0 30px rgba(244,63,94,0.55)",
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 6. DrawSVG Path Drawing                                            */
/* ------------------------------------------------------------------ */
export function DrawSvgPathDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.set(root.querySelectorAll(".draw-path"), { drawSVG: "0%" })
    gsap.to(root.querySelectorAll(".draw-path"), {
      drawSVG: "100%",
      duration: 2,
      ease: "power2.inOut",
      stagger: 0.18,
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <svg viewBox="0 0 300 160" className="h-full w-full max-w-[320px]">
        <path
          className="draw-path"
          d="M20,80 C60,20 100,140 150,80 S240,20 280,80"
          fill="none"
          stroke="var(--accent-emerald)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle
          className="draw-path"
          cx="280"
          cy="80"
          r="6"
          fill="var(--accent-amber)"
          stroke="none"
        />
        <path
          className="draw-path"
          d="M20,140 L80,140 L80,110"
          fill="none"
          stroke="var(--accent-violet)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 7. MorphSVG Shape Morph                                            */
/* ------------------------------------------------------------------ */
export function MorphSvgShapeDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const shape = root.querySelector("#morph-shape") as SVGPathElement
    // Target shape paths (hidden, used only as morph targets)
    const heart = root.querySelector("#target-heart") as SVGPathElement
    const blob = root.querySelector("#target-blob") as SVGPathElement
    const star = root.querySelector("#target-star") as SVGPathElement

    // Reset to star shape on each replay
    gsap.set(shape, { morphSVG: star.getAttribute("d")! })

    const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "power2.inOut", duration: 1.3 } })
    tl.to(shape, { morphSVG: heart.getAttribute("d")! })
      .to(shape, { morphSVG: blob.getAttribute("d")! })
      .to(shape, { morphSVG: star.getAttribute("d")! })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <svg viewBox="0 0 100 100" className="h-32 w-32">
        {/* Hidden morph target shapes */}
        <path id="target-star" d="M50,5 L61,38 L96,38 L68,59 L79,93 L50,72 L21,93 L32,59 L4,38 L39,38 Z" style={{ display: "none" }} />
        <path id="target-heart" d="M50,88 C20,68 5,50 5,32 C5,18 16,8 28,8 C38,8 46,14 50,22 C54,14 62,8 72,8 C84,8 95,18 95,32 C95,50 80,68 50,88 Z" style={{ display: "none" }} />
        <path id="target-blob" d="M50,5 C75,5 95,25 95,50 C95,72 78,92 55,95 C30,98 8,80 5,55 C2,30 25,5 50,5 Z" style={{ display: "none" }} />
        {/* The animated shape */}
        <path
          id="morph-shape"
          d="M50,5 L61,38 L96,38 L68,59 L79,93 L50,72 L21,93 L32,59 L4,38 L39,38 Z"
          fill="var(--accent-rose)"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
          style={{ filter: "drop-shadow(0 6px 16px rgba(244,63,94,0.45))" }}
        />
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 8. 3D Carousel Ring                                                */
/* ------------------------------------------------------------------ */
export function ThreeDCarouselRingDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const ring = root.querySelector(".ring") as HTMLElement
    const items = gsap.utils.toArray<HTMLElement>(".ring-item")
    const step = 360 / items.length
    const radius = 95

    // Place each tile at the ring center, then rotate it out by its angle.
    // transformOrigin behind the tile (negative Z) swings it forward into a ring.
    items.forEach((item, i) => {
      gsap.set(item, {
        rotationY: i * step,
        transformOrigin: "50% 50% -" + radius + "px",
      })
    })

    gsap.to(ring, {
      rotationY: "+=360",
      duration: 12,
      ease: "none",
      repeat: -1,
    })
  })

  const colors = [
    "var(--accent-emerald)",
    "var(--accent-amber)",
    "var(--accent-rose)",
    "var(--accent-violet)",
    "var(--accent-emerald)",
    "var(--accent-amber)",
    "var(--accent-rose)",
    "var(--accent-violet)",
  ]
  return (
    <div
      ref={scope}
      className="flex h-full w-full items-center justify-center overflow-hidden bg-grid"
      style={{ perspective: 700 }}
    >
      <div
        className="ring relative"
        style={{ transformStyle: "preserve-3d", width: 0, height: 0 }}
      >
        {colors.map((c, i) => (
          <div
            key={i}
            className="ring-item absolute flex h-12 w-12 items-center justify-center rounded-xl text-xs font-black text-[oklch(0.16_0.012_260)] shadow-lg"
            style={{
              background: c,
              // Center each tile on the ring origin (width/height = 48px → offset -24px)
              left: "-24px",
              top: "-24px",
            }}
          >
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 9. Draggable Throw Card (Draggable + InertiaPlugin)                */
/* ------------------------------------------------------------------ */
export function DraggableThrowCardDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, () => {
    // Entrance only; Draggable is set up in a persistent effect below.
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const card = root.querySelector(".throw-card") as HTMLElement
    const area = root.querySelector(".drag-area") as HTMLElement

    gsap.set(card, { x: 0, y: 0, rotation: 0 })

    const inst = Draggable.create(card, {
      type: "x,y",
      inertia: true,
      bounds: area,
      edgeResistance: 0.65,
      throwResistance: 2000,
      onDragStart: () => gsap.to(card, { rotation: 4, duration: 0.3 }),
      onDragEnd: function () {
        gsap.to(card, {
          x: 0,
          y: 0,
          rotation: 0,
          duration: 0.9,
          ease: "elastic.out(1, 0.6)",
        })
      },
    })

    const float = gsap.to(card, {
      y: "+=6",
      duration: 1.6,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    })

    return () => {
      inst.forEach((d) => d.kill())
      float.kill()
    }
  }, [])

  return (
    <div ref={scope} className="drag-area relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh">
      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
        drag &amp; throw me
      </div>
      <div
        className="throw-card absolute flex h-24 w-36 cursor-grab flex-col items-center justify-center rounded-2xl border border-[var(--accent-emerald)]/50 shadow-xl active:cursor-grabbing"
        style={{
          background: "linear-gradient(135deg, var(--accent-emerald), var(--accent-amber))",
          color: "oklch(0.16 0.012 260)",
        }}
      >
        <div className="text-2xl">🃏</div>
        <div className="mt-1 text-xs font-bold">Throw me</div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 10. Magnifying Dock (proximity-driven scale)                       */
/* ------------------------------------------------------------------ */
export function DraggableMagnifyingDockDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".dock-item"), {
      y: 30,
      opacity: 0,
      duration: 0.5,
      stagger: 0.05,
      ease: "back.out(1.7)",
    })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const dock = root.querySelector(".dock") as HTMLElement
    const icons = gsap.utils.toArray<HTMLElement>(".dock-item")

    const onMove = (e: PointerEvent) => {
      icons.forEach((icon) => {
        const r = icon.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const dist = Math.abs(e.clientX - cx)
        const scale = gsap.utils.clamp(1, 1.9, 1.9 - dist / 90)
        gsap.to(icon, {
          scale,
          y: scale > 1.2 ? -(scale - 1) * 12 : 0,
          duration: 0.25,
          ease: "power2.out",
        })
      })
    }
    const onLeave = () => {
      gsap.to(icons, { scale: 1, y: 0, duration: 0.4, ease: "power3.out" })
    }
    dock.addEventListener("pointermove", onMove)
    dock.addEventListener("pointerleave", onLeave)
    return () => {
      dock.removeEventListener("pointermove", onMove)
      dock.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  const emojis = ["🚀", "⚡", "🎨", "📦", "🔮", "🎯", "✨", "🌊"]
  return (
    <div ref={scope} className="flex h-full w-full items-end justify-center overflow-hidden bg-grid pb-6">
      <div className="dock flex items-end gap-1.5 rounded-2xl border border-border/60 bg-card/60 px-3 py-2 backdrop-blur-sm">
        {emojis.map((e, i) => (
          <div
            key={i}
            className="dock-item flex h-9 w-9 origin-bottom items-center justify-center rounded-xl bg-muted text-lg"
            style={{ willChange: "transform" }}
          >
            {e}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 11. Draggable Slider Knob                                          */
/* ------------------------------------------------------------------ */
export function DraggableSliderKnobDemo({ trigger }: DemoProps) {
  const [pct, setPct] = useState(0)
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".slider-wrap"), {
      scale: 0.8,
      opacity: 0,
      duration: 0.6,
      ease: "back.out(1.7)",
    })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const track = root.querySelector(".slider-track") as HTMLElement
    const knob = root.querySelector(".slider-knob") as HTMLElement
    const fill = root.querySelector(".slider-fill") as HTMLElement

    gsap.set(knob, { x: 0 })
    gsap.set(fill, { scaleX: 0 })

    const inst = Draggable.create(knob, {
      type: "x",
      bounds: track,
      liveSnap: { x: (x: number) => Math.round(x / 20) * 20 },
      onDrag: function () {
        const max = track.offsetWidth - knob.offsetWidth
        const p = max > 0 ? this.x / max : 0
        gsap.set(fill, { scaleX: p })
        setPct(Math.round(p * 100))
      },
    })

    return () => {
      inst.forEach((d) => d.kill())
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center gap-5 bg-mesh px-8">
      <div className="slider-wrap w-full max-w-[240px]">
        <div className="slider-track relative h-2 w-full rounded-full bg-muted">
          <div
            className="slider-fill absolute left-0 top-0 h-full origin-left rounded-full"
            style={{
              width: "100%",
              transform: "scaleX(0)",
              background: "linear-gradient(90deg, var(--accent-emerald), var(--accent-amber))",
            }}
          />
          <div
            className="slider-knob absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-background shadow-lg active:cursor-grabbing"
            style={{ left: 0, background: "var(--accent-emerald)" }}
          />
        </div>
      </div>
      <div className="flex items-baseline gap-1 font-mono">
        <span className="text-2xl font-black tabular-nums text-gradient">{pct}</span>
        <span className="text-sm text-muted-foreground">%</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 12. ScrambleText Cycle (official ScrambleTextPlugin)               */
/* ------------------------------------------------------------------ */
export function ScrambleTextCycleDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const el = root.querySelector(".scramble") as HTMLElement
    const words = ["CREATE", "ANIMATE", "INSPIRE", "SHIP IT"]
    const tl = gsap.timeline({ repeat: -1 })
    words.forEach((word) => {
      tl.to(el, {
        duration: 1.2,
        scrambleText: { text: word, chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ#", speed: 0.5 },
        ease: "none",
      }).to(el, { duration: 1.4 })
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <span
        className="scramble font-mono text-3xl font-black tracking-[0.15em] text-[var(--accent-emerald)] sm:text-4xl"
        style={{ textShadow: "0 0 18px rgba(16,185,129,0.4)" }}
      >
        CREATE
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 13. Observer Swipe Gallery                                          */
/* ------------------------------------------------------------------ */
export function ObserverSwipeGalleryDemo({ trigger }: DemoProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const scope = useDemo(trigger, () => {
    // entrance only; Observer set up persistently below
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const slides = gsap.utils.toArray<HTMLElement>(".obs-slide")
    let current = 0

    const goTo = (index: number) => {
      current = gsap.utils.clamp(0, slides.length - 1, index)
      setCurrentSlide(current)
      gsap.to(slides, {
        xPercent: -100 * current,
        duration: 0.6,
        ease: "power3.inOut",
      })
    }

    // Auto-advance for the demo
    const auto = gsap.timeline({ repeat: -1 })
    auto.to({}, { duration: 2.2, onComplete: () => goTo((current + 1) % slides.length) })

    const obs = Observer.create({
      target: root,
      type: "pointer,touch",
      preventDefault: false,
      onRight: () => goTo(current - 1),
      onLeft: () => goTo(current + 1),
      onUp: () => goTo(current + 1),
      onDown: () => goTo(current - 1),
    })

    return () => {
      obs.kill()
      auto.kill()
    }
  }, [])

  const panels = [
    { n: "01", label: "Observe", color: "var(--accent-emerald)" },
    { n: "02", label: "Swipe", color: "var(--accent-amber)" },
    { n: "03", label: "Respond", color: "var(--accent-rose)" },
  ]
  return (
    <div ref={scope} className="relative h-full w-full cursor-grab overflow-hidden bg-grid active:cursor-grabbing">
      <div className="flex h-full" style={{ willChange: "transform" }}>
        {panels.map((p, i) => (
          <div
            key={i}
            className="obs-slide flex h-full w-full shrink-0 flex-col items-center justify-center gap-2"
          >
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl text-sm font-black text-[oklch(0.16_0.012_260)] shadow-lg"
              style={{ background: p.color }}
            >
              {p.n}
            </div>
            <div className="text-xl font-black tracking-tight text-foreground">{p.label}</div>
            <div className="text-[11px] text-muted-foreground">slide {i + 1} / {panels.length}</div>
          </div>
        ))}
      </div>
      {/* Dot indicators + hint */}
      <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2">
        {panels.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === currentSlide ? "w-5 bg-[var(--accent-emerald)]" : "w-1.5 bg-muted-foreground/40"
            )}
          />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 14. 3D Char Tumble (SplitText chars + 3D rotation)                 */
/* ------------------------------------------------------------------ */
export function TextSplitChars3dDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const headline = root.querySelector(".headline") as HTMLElement
    // Reset to plain text each replay, then split
    headline.innerHTML = "TUMBLE"
    const split = new SplitText(headline, { type: "chars", charsClass: "char" })
    gsap.set(split.chars, { display: "inline-block" })
    // fromTo guarantees the end state is visible even if the tween is interrupted
    gsap.fromTo(
      split.chars,
      {
        rotationX: -90,
        rotationY: 45,
        z: -200,
        opacity: 0,
      },
      {
        rotationX: 0,
        rotationY: 0,
        z: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out",
        stagger: { each: 0.06, from: "start" },
        transformPerspective: 800,
      }
    )
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid" style={{ perspective: 800 }}>
      <h3
        className="headline text-5xl font-black tracking-tight text-[var(--accent-emerald)] sm:text-6xl"
        style={{ transformStyle: "preserve-3d" }}
      >
        TUMBLE
      </h3>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 15. CustomEase Curve                                                */
/* ------------------------------------------------------------------ */
export function CustomEaseBounceDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    try {
      CustomEase.create("springy", "M0,0 C0.4,0 0.2,1 0.6,1.1 0.8,1.15 1,1 1,1")
    } catch {
      // already registered
    }
    const ball = root.querySelector(".ce-ball") as HTMLElement
    gsap.set(ball, { y: -80 })
    gsap.to(ball, {
      y: 0,
      duration: 1.2,
      ease: "springy",
      repeat: -1,
      yoyo: true,
    })
    // Also animate the curve preview stroke
    const path = root.querySelector(".ce-path") as SVGPathElement
    if (path) {
      const len = path.getTotalLength()
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
      gsap.to(path, { strokeDashoffset: 0, duration: 2, ease: "none", repeat: -1, yoyo: true })
    }
  })

  return (
    <div ref={scope} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-grid">
      {/* Curve preview in corner */}
      <svg viewBox="0 0 100 100" className="absolute bottom-2 right-2 h-12 w-12 opacity-50">
        <line x1="0" y1="100" x2="100" y2="0" stroke="currentColor" strokeWidth="0.5" className="text-muted-foreground" />
        <path
          className="ce-path"
          d="M0,100 C40,100 20,0 60,-10 80,-15 100,0 100,0"
          fill="none"
          stroke="var(--accent-amber)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <div
        className="ce-ball h-10 w-10 rounded-full"
        style={{
          background: "radial-gradient(circle at 35% 35%, var(--accent-amber), var(--accent-rose))",
          boxShadow: "0 8px 24px -4px rgba(244,63,94,0.5)",
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 16. Draggable Snap Carousel                                         */
/* ------------------------------------------------------------------ */
export function DraggableSnapCarouselDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, () => {
    // entrance only; Draggable set up persistently below
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const track = root.querySelector(".carousel-track") as HTMLElement
    const cards = gsap.utils.toArray<HTMLElement>(".carousel-card")

    // Snap points: center each card in the viewport
    const getSnap = () =>
      cards.map((c) => {
        const r = c.getBoundingClientRect()
        const trackR = track.getBoundingClientRect()
        return -(c.offsetLeft + c.offsetWidth / 2 - trackR.width / 2)
      })

    gsap.set(track, { x: 0 })

    const inst = Draggable.create(track, {
      type: "x",
      inertia: true,
      edgeResistance: 0.65,
      bounds: { minX: -(track.scrollWidth - root.offsetWidth), maxX: 0 },
      snap: { x: (x: number) => gsap.utils.snap(getSnap(), x) },
    })

    return () => {
      inst.forEach((d) => d.kill())
    }
  }, [])

  const items = [
    { n: "01", color: "var(--accent-emerald)" },
    { n: "02", color: "var(--accent-amber)" },
    { n: "03", color: "var(--accent-rose)" },
    { n: "04", color: "var(--accent-violet)" },
    { n: "05", color: "var(--accent-emerald)" },
  ]
  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-mesh">
      <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
        drag to snap
      </div>
      <div className="flex h-full items-center">
        <div className="carousel-track flex cursor-grab items-center gap-3 px-16 active:cursor-grabbing" style={{ willChange: "transform" }}>
          {items.map((it, i) => (
            <div
              key={i}
              className="carousel-card flex h-28 w-36 shrink-0 items-center justify-center rounded-2xl text-lg font-black text-[oklch(0.16_0.012_260)] shadow-lg"
              style={{ background: it.color, opacity: 0.9 }}
            >
              {it.n}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 17. CustomWiggle Shake                                              */
/* ------------------------------------------------------------------ */
export function CustomWiggleShakeDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    try {
      CustomWiggle.create("shakeWiggle", { wiggles: 8, type: "random" })
    } catch {
      // already registered
    }
    const box = root.querySelector(".cw-box") as HTMLElement
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
    tl.to(box, {
      rotation: "shakeWiggle",
      duration: 0.6,
      ease: "power2.inOut",
    })
    // small x/y wobble layered on top
    tl.to(
      box,
      {
        x: () => gsap.utils.random(-4, 4),
        duration: 0.08,
        repeat: 7,
        yoyo: true,
        ease: "none",
      },
      0
    )
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <div
        className="cw-box flex h-24 w-32 flex-col items-center justify-center rounded-2xl border border-[var(--accent-rose)]/50 shadow-xl"
        style={{
          background: "linear-gradient(135deg, var(--accent-rose), var(--accent-violet))",
          color: "oklch(0.16 0.012 260)",
        }}
      >
        <div className="text-2xl">⚠️</div>
        <div className="mt-1 text-xs font-bold">Shake!</div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 18. ScrollSmoother Parallax (card-adapted demo)                    */
/* ------------------------------------------------------------------ */
export function ScrollSmootherParallaxDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    // Animate two layers at different speeds to simulate the parallax effect
    // that ScrollSmoother's data-speed provides on a full page.
    const tl = gsap.timeline({ repeat: -1, yoyo: true })
    tl.to(root.querySelector(".ss-back"), { y: -18, duration: 3, ease: "sine.inOut" })
    tl.to(root.querySelector(".ss-front"), { y: 14, duration: 3, ease: "sine.inOut" }, 0)
    tl.to(root.querySelector(".ss-badge"), { rotation: 360, duration: 6, ease: "none" }, 0)
  })

  return (
    <div ref={scope} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh">
      <div className="ss-back pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-violet)]/20 blur-xl" />
      <div className="ss-front relative flex flex-col items-center gap-2 rounded-2xl border border-border/60 bg-card/80 px-6 py-5 shadow-xl backdrop-blur-sm">
        <div
          className="ss-badge flex h-12 w-12 items-center justify-center rounded-full text-sm font-black text-[oklch(0.16_0.012_260)]"
          style={{ background: "var(--accent-emerald)" }}
        >
          ƒ
        </div>
        <div className="text-sm font-bold text-foreground">Buttery smooth</div>
        <div className="text-[11px] text-muted-foreground">ScrollSmoother parallax</div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 19. Magnetic Proximity Grid                                        */
/* ------------------------------------------------------------------ */
export function AdvancedMagneticGridDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    // Reveal animation
    gsap.fromTo(
      root.querySelectorAll(".grid-item"),
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 0.6, duration: 0.5, stagger: { grid: [4, 6], each: 0.02 }, ease: "back.out(1.5)" }
    )
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const items = root.querySelectorAll(".grid-item")

    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top

      items.forEach((item) => {
        const itemRect = item.getBoundingClientRect()
        const cx = itemRect.left - rect.left + itemRect.width / 2
        const cy = itemRect.top - rect.top + itemRect.height / 2
        const dx = mx - cx
        const dy = my - cy
        const dist = Math.sqrt(dx * dx + dy * dy)

        const angle = Math.atan2(dy, dx) * (180 / Math.PI)
        const force = Math.max(0, 1 - dist / 110)

        gsap.to(item, {
          rotation: angle,
          scale: 1 + force * 0.65,
          opacity: 0.4 + force * 0.6,
          duration: 0.25,
          ease: "power2.out",
        })
      })
    }

    const onLeave = () => {
      gsap.to(items, {
        rotation: 0,
        scale: 1,
        opacity: 0.6,
        duration: 0.4,
        ease: "power3.out",
      })
    }

    root.addEventListener("pointermove", onMove)
    root.addEventListener("pointerleave", onLeave)
    return () => {
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  const dots = Array.from({ length: 24 })

  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-grid cursor-crosshair flex items-center justify-center p-6">
      <div className="grid grid-cols-6 gap-3.5">
        {dots.map((_, i) => (
          <div
            key={i}
            className="grid-item flex h-5 w-5 items-center justify-center rounded-md font-mono text-[9px] font-black text-muted-foreground opacity-60"
            style={{ willChange: "transform" }}
          >
            →
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 20. Scroll-Speed Interactive Marquee                               */
/* ------------------------------------------------------------------ */
export function AdvancedMarqueeSpeedDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const track = root.querySelector(".mq-track") as HTMLElement
    track.querySelectorAll(".mq-item[data-clone]").forEach((c) => c.remove())
    const originals = gsap.utils.toArray<HTMLElement>(".mq-item[data-original]")
    
    originals.forEach((item) => {
      const clone = item.cloneNode(true) as HTMLElement
      clone.setAttribute("data-clone", "")
      clone.removeAttribute("data-original")
      track.appendChild(clone)
    })

    const totalWidth = track.scrollWidth / 2
    const loop = gsap.to(track, {
      x: -totalWidth,
      duration: 12,
      ease: "none",
      repeat: -1,
      modifiers: {
        x: gsap.utils.unitize((x) => gsap.utils.wrap(0, -totalWidth, parseFloat(x))),
      },
    })

    const scrollTriggerInstance = ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const velocity = self.getVelocity()
        const dirMultiplier = velocity >= 0 ? 1 : -1
        const speed = gsap.utils.clamp(0.5, 7, 0.5 + Math.abs(velocity) * 0.004)
        gsap.to(loop, {
          timeScale: speed * dirMultiplier,
          duration: 0.35,
          overwrite: "auto",
        })
      },
    })

    return () => {
      scrollTriggerInstance.kill()
      loop.kill()
    }
  })

  const words = ["SCROLL SPEED", "FAST", "SLOW", "GSAP TICKER", "VELOCITY"]
  return (
    <div ref={scope} className="flex h-full w-full flex-col justify-center overflow-hidden bg-mesh gap-2">
      <div className="mq-track flex gap-4 px-4 py-1.5" style={{ willChange: "transform" }}>
        {words.map((w, i) => (
          <div
            key={i}
            data-original
            className="mq-item flex shrink-0 items-center rounded-full border border-[var(--accent-amber)]/45 bg-card/65 px-4 py-1 text-[11px] font-black uppercase tracking-wider text-[var(--accent-amber)] shadow-md"
          >
            {w}
          </div>
        ))}
      </div>
      <div className="pointer-events-none text-center text-[9px] font-medium uppercase tracking-widest text-muted-foreground">
        scroll the page to change speed/direction
      </div>
    </div>
  )
}

