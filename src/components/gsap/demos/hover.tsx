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



export function HoverUnderlineWipeDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".wipe-link"), { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const links = root.querySelectorAll(".wipe-link")
    const cleanups: (() => void)[] = []
    links.forEach((link) => {
      const bar = link.querySelector(".wipe-bar") as HTMLElement
      if (!bar) return
      gsap.set(bar, { xPercent: -100 })
      const enter = () => gsap.to(bar, { xPercent: 100, duration: 0.4, ease: "power3.out" })
      const leave = () => gsap.to(bar, { xPercent: 200, duration: 0.4, ease: "power3.out", onComplete: () => gsap.set(bar, { xPercent: -100 }) })
      link.addEventListener("mouseenter", enter)
      link.addEventListener("mouseleave", leave)
      cleanups.push(() => { link.removeEventListener("mouseenter", enter); link.removeEventListener("mouseleave", leave) })
    })
    return () => cleanups.forEach((fn) => fn())
  }, [trigger])

  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center gap-5 bg-mesh">
      {["Components", "Showcase", "Playground"].map((label) => (
        <a key={label} className="wipe-link relative cursor-pointer text-xl font-bold text-zinc-100 sm:text-2xl" style={{ display: "inline-block" }}>
          {label}
          <span className="wipe-bar absolute left-0 bottom-0 h-0.5 w-full" style={{ background: "var(--accent-emerald)" }} />
        </a>
      ))}
    </div>
  )
}

export function HoverImageZoomPanDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".zoom-frame"), { scale: 0.85, opacity: 0, duration: 0.7, ease: "power3.out" })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const frame = root.querySelector(".zoom-frame") as HTMLElement
    const img = root.querySelector(".zoom-img") as HTMLElement
    if (!frame || !img) return
    const move = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width - 0.5) * 24
      const y = ((e.clientY - r.top) / r.height - 0.5) * 24
      gsap.to(img, { x, y, scale: 1.2, duration: 0.6, ease: "power3.out" })
    }
    const leave = () => gsap.to(img, { x: 0, y: 0, scale: 1, duration: 0.6, ease: "power3.out" })
    frame.addEventListener("pointermove", move)
    frame.addEventListener("pointerleave", leave)
    return () => { frame.removeEventListener("pointermove", move); frame.removeEventListener("pointerleave", leave) }
  }, [trigger])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh p-6">
      <div className="zoom-frame relative h-44 w-64 overflow-hidden rounded-2xl border border-border/60">
        <div className="zoom-img absolute inset-0" style={{ background: "linear-gradient(135deg,#0ea5e9,#6366f1,#ec4899)", backgroundSize: "150% 150%" }} />
        <div className="absolute inset-0 flex items-end p-3">
          <span className="text-xs font-bold text-white/90">Hover me</span>
        </div>
      </div>
    </div>
  )
}

export function HoverButtonFillDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".fill-btn"), { scale: 0.8, opacity: 0, duration: 0.6, ease: "back.out(1.7)" })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const btn = root.querySelector(".fill-btn") as HTMLElement
    if (!btn) return
    const fill = btn.querySelector(".fill-layer") as HTMLElement
    const label = btn.querySelector(".fill-label") as HTMLElement
    if (!fill || !label) return
    gsap.set(fill, { clipPath: "inset(100% 0 0 0)" })
    const enter = () => {
      gsap.to(fill, { clipPath: "inset(0 0 0 0)", duration: 0.4, ease: "power3.out" })
      gsap.to(label, { color: "#0b0b0b", duration: 0.4 })
    }
    const leave = () => {
      gsap.to(fill, { clipPath: "inset(100% 0 0 0)", duration: 0.4, ease: "power3.out" })
      gsap.to(label, { color: "#fafafa", duration: 0.4 })
    }
    btn.addEventListener("mouseenter", enter)
    btn.addEventListener("mouseleave", leave)
    return () => { btn.removeEventListener("mouseenter", enter); btn.removeEventListener("mouseleave", leave) }
  }, [trigger])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <button className="fill-btn relative overflow-hidden rounded-xl border border-border px-6 py-3 text-sm font-bold" style={{ background: "transparent" }}>
        <span className="fill-layer absolute inset-0" style={{ background: "var(--accent-emerald)" }} />
        <span className="fill-label relative" style={{ color: "#fafafa" }}>Get Started</span>
      </button>
    </div>
  )
}

export function ParallaxMouseSceneDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".p-layer"), { opacity: 0, scale: 0.9, duration: 0.6, stagger: 0.08, ease: "power3.out" })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const scene = root.querySelector(".parallax-scene") as HTMLElement
    if (!scene) return
    const layers = scene.querySelectorAll(".p-layer")
    const move = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      layers.forEach((layer, i) => {
        const depth = (i + 1) * 14
        gsap.to(layer, { x: x * depth, y: y * depth, duration: 0.6, ease: "power3.out" })
      })
    }
    const leave = () => gsap.to(layers, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" })
    scene.addEventListener("pointermove", move)
    scene.addEventListener("pointerleave", leave)
    return () => { scene.removeEventListener("pointermove", move); scene.removeEventListener("pointerleave", leave) }
  }, [trigger])

  return (
    <div ref={scope} className="parallax-scene relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh">
      {/* Sun (back) */}
      <div className="p-layer absolute h-16 w-16 rounded-full" style={{ background: "radial-gradient(circle, #fbbf24, #f59e0b)", top: "18%", opacity: 0.8 }} />
      {/* Mountains (mid-back) */}
      <svg className="p-layer absolute bottom-0 left-0 w-full" viewBox="0 0 300 100" preserveAspectRatio="none" style={{ height: "60%", opacity: 0.5 }}>
        <polygon points="0,100 60,40 120,100" fill="#1e293b" />
        <polygon points="80,100 160,30 240,100" fill="#0f172a" />
      </svg>
      {/* Hills (mid) */}
      <svg className="p-layer absolute bottom-0 left-0 w-full" viewBox="0 0 300 80" preserveAspectRatio="none" style={{ height: "40%", opacity: 0.7 }}>
        <path d="M0,80 Q75,20 150,80 T300,80 L300,80 L0,80 Z" fill="#334155" />
      </svg>
      {/* Foreground text (front) */}
      <div className="p-layer relative z-10 text-3xl font-black text-gradient">EXPLORE</div>
    </div>
  )
}

export function ParallaxLogoTiltDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".logo-wrap"), { scale: 0.7, opacity: 0, duration: 0.7, ease: "back.out(1.7)" })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const logo = root.querySelector(".logo-wrap") as HTMLElement
    if (!logo) return
    const layers = logo.querySelectorAll(".logo-layer")
    const move = (e: PointerEvent) => {
      const r = logo.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      layers.forEach((layer, i) => {
        gsap.to(layer, { x: x * (8 + i * 6), y: y * (8 + i * 6), duration: 0.5, ease: "power3.out" })
      })
    }
    const leave = () => gsap.to(layers, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" })
    logo.addEventListener("pointermove", move)
    logo.addEventListener("pointerleave", leave)
    return () => { logo.removeEventListener("pointermove", move); logo.removeEventListener("pointerleave", leave) }
  }, [trigger])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="logo-wrap relative" style={{ width: 100, height: 100 }}>
        {/* Shadow layer (back) */}
        <div className="logo-layer absolute inset-0 flex items-center justify-center text-6xl font-black" style={{ color: "rgba(0,0,0,0.4)", filter: "blur(8px)" }}>G</div>
        {/* Glow layer (mid) */}
        <div className="logo-layer absolute inset-0 flex items-center justify-center text-6xl font-black" style={{ color: "var(--accent-cyan)", opacity: 0.3, filter: "blur(4px)" }}>G</div>
        {/* Fill layer (front) */}
        <div className="logo-layer absolute inset-0 flex items-center justify-center text-6xl font-black text-gradient">G</div>
      </div>
    </div>
  )
}
