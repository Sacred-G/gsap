'use client'

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { SplitText } from "gsap/SplitText"
import { Flip } from "gsap/Flip"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin"
import { useDemo, type DemoProps } from "./shared"

gsap.registerPlugin(SplitText, Flip, ScrollTrigger, DrawSVGPlugin, MorphSVGPlugin)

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
    gsap.set(shape, { morphSVG: star.getAttribute("d") })

    const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "power2.inOut", duration: 1.3 } })
    tl.to(shape, { morphSVG: heart.getAttribute("d") })
      .to(shape, { morphSVG: blob.getAttribute("d") })
      .to(shape, { morphSVG: star.getAttribute("d") })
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
