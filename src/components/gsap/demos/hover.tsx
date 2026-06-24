'use client'

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { useDemo, type DemoProps } from "./shared"

export function HoverMagneticDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".magnetic"), {
      scale: 0.6,
      opacity: 0,
      duration: 0.8,
      ease: "elastic.out(1, 0.5)",
    })
  })

  const btnRef = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    const btn = btnRef.current
    if (!btn) return
    const onMove = (e: MouseEvent) => {
      const r = btn.getBoundingClientRect()
      const x = e.clientX - r.left - r.width / 2
      const y = e.clientY - r.top - r.height / 2
      gsap.to(btn, { x: x * 0.4, y: y * 0.4, duration: 0.4, ease: "power3.out" })
    }
    const onLeave = () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" })
    }
    btn.addEventListener("mousemove", onMove)
    btn.addEventListener("mouseleave", onLeave)
    return () => {
      btn.removeEventListener("mousemove", onMove)
      btn.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <button
        ref={btnRef}
        className="magnetic rounded-full bg-[var(--accent-emerald)] px-8 py-3 text-sm font-semibold text-[oklch(0.16_0.012_260)] shadow-lg"
      >
        Hover me
      </button>
    </div>
  )
}

export function HoverTilt3dDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".tilt-card"), {
      rotateY: -35,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
    })
  })

  const cardRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const onMove = (e: MouseEvent) => {
      const r = card.getBoundingClientRect()
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -20
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 20
      gsap.to(card, { rotateX: rx, rotateY: ry, duration: 0.3, ease: "power2.out", transformPerspective: 800 })
    }
    const onLeave = () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" })
    }
    card.addEventListener("mousemove", onMove)
    card.addEventListener("mouseleave", onLeave)
    return () => {
      card.removeEventListener("mousemove", onMove)
      card.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh" style={{ perspective: 800 }}>
      <div
        ref={cardRef}
        className="tilt-card flex h-32 w-44 flex-col items-center justify-center rounded-2xl border border-[var(--accent-amber)]/40 bg-card/80 shadow-xl"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="text-3xl">🕹️</div>
        <div className="mt-2 text-sm font-semibold text-foreground">Tilt me</div>
        <div className="text-[11px] text-muted-foreground">move the cursor</div>
      </div>
    </div>
  )
}

export function HoverScaleGlowDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".glow"), {
      scale: 0.85,
      opacity: 0,
      duration: 0.7,
      ease: "power3.out",
    })
  })

  const elRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const el = elRef.current
    if (!el) return
    const onEnter = () => {
      gsap.to(el, {
        scale: 1.06,
        boxShadow: "0 18px 50px -12px rgba(16,185,129,0.55)",
        duration: 0.4,
        ease: "power3.out",
      })
    }
    const onLeave = () => {
      gsap.to(el, { scale: 1, boxShadow: "0 0 0 rgba(16,185,129,0)", duration: 0.5, ease: "power3.out" })
    }
    el.addEventListener("mouseenter", onEnter)
    el.addEventListener("mouseleave", onLeave)
    return () => {
      el.removeEventListener("mouseenter", onEnter)
      el.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <div
        ref={elRef}
        className="glow flex h-32 w-44 flex-col items-center justify-center rounded-2xl border border-border bg-card"
      >
        <div className="text-2xl">✨</div>
        <div className="mt-2 text-sm font-semibold">Glow Card</div>
        <div className="text-[11px] text-muted-foreground">hover to lift</div>
      </div>
    </div>
  )
}

export function HoverSpotlightCardDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".spotlight-card"), {
      scale: 0.85,
      opacity: 0,
      duration: 0.7,
      ease: "power3.out",
    })
  })

  const cardRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const onMove = (e: MouseEvent) => {
      const r = card.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      gsap.to(card, {
        "--x": `${x}px`,
        "--y": `${y}px`,
        duration: 0.3,
        ease: "power2.out",
      })
    }
    card.addEventListener("mousemove", onMove)
    return () => card.removeEventListener("mousemove", onMove)
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid px-6">
      <div
        ref={cardRef}
        className="spotlight-card group relative flex h-32 w-52 flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-card/45 shadow-xl transition-colors duration-300 hover:bg-card/75"
        style={{
          "--x": "0px",
          "--y": "0px",
        } as React.CSSProperties}
      >
        {/* Glow spotlight background */}
        <div
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: "radial-gradient(85px circle at var(--x) var(--y), rgba(16,185,129,0.15), transparent 80%)",
          }}
        />
        {/* Glow spotlight border */}
        <div
          className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            border: "2px solid transparent",
            background: "radial-gradient(85px circle at var(--x) var(--y), rgba(16,185,129,0.65), transparent 80%)",
            WebkitMask: "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />
        <div className="relative z-10 flex flex-col items-center">
          <div className="text-3xl text-[var(--accent-emerald)] transition-transform duration-300 group-hover:scale-110">🔦</div>
          <div className="mt-1 text-sm font-semibold text-foreground">Spotlight Card</div>
          <div className="text-[11px] text-muted-foreground">move pointer inside</div>
        </div>
      </div>
    </div>
  )
}

export function HoverSparkBurstDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".spark-btn"), {
      scale: 0.8,
      opacity: 0,
      duration: 0.6,
      ease: "back.out(1.5)",
    })
  })

  const btnRef = useRef<HTMLButtonElement | null>(null)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = btnRef.current
    if (!btn) return
    const r = btn.getBoundingClientRect()
    const px = e.clientX - r.left
    const py = e.clientY - r.top

    for (let i = 0; i < 15; i++) {
      const spark = document.createElement("span")
      spark.className = "absolute pointer-events-none rounded-full"
      spark.style.width = "6px"
      spark.style.height = "6px"
      spark.style.zIndex = "20"
      btn.appendChild(spark)

      const angle = Math.random() * Math.PI * 2
      const dist = 30 + Math.random() * 55

      gsap.set(spark, {
        x: px,
        y: py,
        xPercent: -50,
        yPercent: -50,
        scale: Math.random() * 0.8 + 0.4,
        backgroundColor: `hsl(${Math.random() * 360}, 85%, 65%)`,
      })

      gsap.to(spark, {
        x: px + Math.cos(angle) * dist,
        y: py + Math.sin(angle) * dist + 20, // gravity drop
        opacity: 0,
        scale: 0,
        duration: 0.6 + Math.random() * 0.4,
        ease: "power2.out",
        onComplete: () => spark.remove(),
      })
    }
  }

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh px-6">
      <button
        ref={btnRef}
        onClick={handleClick}
        className="spark-btn relative overflow-hidden rounded-full border border-border bg-card px-8 py-3.5 text-sm font-black text-foreground shadow-lg transition-transform duration-150 active:scale-95 hover:border-foreground/30"
      >
        Click to burst
      </button>
    </div>
  )
}


