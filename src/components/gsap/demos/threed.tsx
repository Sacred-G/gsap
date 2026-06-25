'use client'

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { useDemo, type DemoProps } from "./shared"

export function ThreeDFlipCardDemo({ trigger }: DemoProps) {
  const [flipped, setFlipped] = useState(false)
  const scope = useDemo(trigger, (root) => {
    const card = root.querySelector(".flip-card") as HTMLElement
    const tl = gsap.timeline()
    tl.to(card, { rotateY: 180, duration: 0.8, ease: "power2.inOut", transformPerspective: 900, transformOrigin: "50% 50%" })
      .to(card, { rotateY: 360, duration: 0.8, ease: "power2.inOut" })
    gsap.set(card, { rotateY: 0, delay: tl.duration() })
  })

  const cardRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const onClick = () => {
      setFlipped((f) => {
        const next = !f
        gsap.to(card, {
          rotateY: next ? 180 : 0,
          duration: 0.8,
          ease: "power2.inOut",
          transformPerspective: 900,
          transformOrigin: "50% 50%",
        })
        return next
      })
    }
    card.addEventListener("click", onClick)
    return () => card.removeEventListener("click", onClick)
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh" style={{ perspective: 900 }}>
      <div
        ref={cardRef}
        className="flip-card relative h-36 w-52 cursor-pointer"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[var(--accent-emerald)]/50 bg-card shadow-xl"
          style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
        >
          <div className="text-3xl">🎯</div>
          <div className="mt-2 text-sm font-semibold">Click to flip</div>
        </div>
        <div
          className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[var(--accent-amber)]/50 bg-card shadow-xl"
          style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="text-3xl">✅</div>
          <div className="mt-2 text-sm font-semibold">Back face</div>
        </div>
      </div>
    </div>
  )
}

export function ThreeDCubeRotateDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.to(root.querySelector(".cube"), {
      rotationY: 360,
      duration: 8,
      ease: "none",
      repeat: -1,
    })
    gsap.to(root.querySelector(".cube"), {
      rotationX: 360,
      duration: 12,
      ease: "none",
      repeat: -1,
    })
  })

  const faces = [
    { label: "Front", transform: "translateZ(60px)", color: "var(--accent-emerald)" },
    { label: "Back", transform: "rotateY(180deg) translateZ(60px)", color: "var(--accent-amber)" },
    { label: "Right", transform: "rotateY(90deg) translateZ(60px)", color: "var(--accent-rose)" },
    { label: "Left", transform: "rotateY(-90deg) translateZ(60px)", color: "var(--accent-violet)" },
    { label: "Top", transform: "rotateX(90deg) translateZ(60px)", color: "var(--accent-emerald)" },
    { label: "Bottom", transform: "rotateX(-90deg) translateZ(60px)", color: "var(--accent-amber)" },
  ]
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid" style={{ perspective: 900 }}>
      <div className="cube relative h-32 w-32" style={{ transformStyle: "preserve-3d" }}>
        {faces.map((f, i) => (
          <div
            key={i}
            className="absolute inset-0 flex items-center justify-center rounded-lg border border-white/20 text-xs font-bold text-[oklch(0.16_0.012_260)]"
            style={{
              transform: f.transform,
              background: f.color,
              opacity: 0.82,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {f.label}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ThreeDLayeredHoverDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".layer"), {
      opacity: 0,
      scale: 0.9,
      duration: 0.6,
      stagger: 0.08,
      ease: "power3.out",
    })
  })

  const sceneRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return
    const onMove = (e: MouseEvent) => {
      const r = scene.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      gsap.to(scene.querySelector(".layer-back"), { x: x * -22, y: y * -22, duration: 0.5 })
      gsap.to(scene.querySelector(".layer-mid"), { x: x * 22, y: y * 22, duration: 0.5 })
      gsap.to(scene.querySelector(".layer-front"), { x: x * 45, y: y * 45, duration: 0.5 })
    }
    const onLeave = () => {
      gsap.to(scene.querySelectorAll(".layer-back, .layer-mid, .layer-front"), {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
      })
    }
    scene.addEventListener("mousemove", onMove)
    scene.addEventListener("mouseleave", onLeave)
    return () => {
      scene.removeEventListener("mousemove", onMove)
      scene.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div ref={sceneRef} className="relative h-40 w-56 cursor-crosshair">
        <div className="layer layer-back absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--accent-violet)]/30 blur-sm" />
        <div className="layer layer-mid absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--accent-amber)]/50" />
        <div className="layer layer-front absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-border bg-card text-2xl shadow-xl">
          🪐
        </div>
      </div>
    </div>
  )
}

export function ThreeDFoldingPanelDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    // Initial entrance anim
    gsap.from(root.querySelectorAll(".fold-panel"), {
      rotateY: -60,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: "back.out(1.5)",
    })
  })

  const wrapperRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const wrap = wrapperRef.current
    if (!wrap) return
    const panels = wrap.querySelectorAll(".fold-panel")
    const onEnter = () => {
      gsap.to(panels, {
        rotateY: -35,
        stagger: 0.05,
        duration: 0.6,
        ease: "power2.out",
      })
    }
    const onLeave = () => {
      gsap.to(panels, {
        rotateY: 0,
        stagger: 0.05,
        duration: 0.6,
        ease: "power3.out",
      })
    }
    wrap.addEventListener("mouseenter", onEnter)
    wrap.addEventListener("mouseleave", onLeave)
    return () => {
      wrap.removeEventListener("mouseenter", onEnter)
      wrap.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  const panelsData = [
    { text: "01", color: "var(--accent-emerald)" },
    { text: "02", color: "var(--accent-amber)" },
    { text: "03", color: "var(--accent-rose)" },
  ]

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh px-6" style={{ perspective: 1000 }}>
      <div ref={wrapperRef} className="flex gap-2" style={{ transformStyle: "preserve-3d" }}>
        {panelsData.map((p, i) => (
          <div
            key={i}
            className="fold-panel flex h-24 w-14 items-center justify-center rounded-xl font-black text-[oklch(0.16_0.012_260)] shadow-lg"
            style={{
              backgroundColor: p.color,
              transformOrigin: "left center",
              transformStyle: "preserve-3d",
              willChange: "transform",
            }}
          >
            {p.text}
          </div>
        ))}
      </div>
    </div>
  )
}

export function ThreeDLayeredGlassStackDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    // Initial reveal animation
    gsap.fromTo(
      root.querySelectorAll(".stack-layer"),
      { opacity: 0, scale: 0.8, y: 15 },
      { opacity: 1, scale: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "back.out(1.5)" }
    )
  })

  const stackRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const stack = stackRef.current
    if (!stack) return
    const layers = stack.querySelectorAll(".stack-layer")

    const onMove = (e: MouseEvent) => {
      const r = stack.getBoundingClientRect()
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -25
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 25

      gsap.to(stack, {
        rotateX: rx,
        rotateY: ry,
        duration: 0.4,
        ease: "power2.out",
      })

      layers.forEach((layer, i) => {
        gsap.to(layer, {
          z: (i + 1) * 30,
          x: ry * (i + 1) * 0.7,
          y: -rx * (i + 1) * 0.7,
          duration: 0.4,
          ease: "power2.out",
        })
      })
    }

    const onLeave = () => {
      gsap.to(stack, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" })
      gsap.to(layers, { z: 0, x: 0, y: 0, duration: 0.6, ease: "power3.out" })
    }

    stack.addEventListener("mousemove", onMove)
    stack.addEventListener("mouseleave", onLeave)
    return () => {
      stack.removeEventListener("mousemove", onMove)
      stack.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  const layersColors = [
    "linear-gradient(135deg, rgba(244,63,94,0.15), rgba(139,92,246,0.15))",
    "linear-gradient(135deg, rgba(245,158,11,0.2), rgba(244,63,94,0.2))",
    "linear-gradient(135deg, rgba(16,185,129,0.25), rgba(245,158,11,0.25))",
  ]

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh px-6" style={{ perspective: 1200 }}>
      <div
        ref={stackRef}
        className="glass-stack relative h-28 w-44 cursor-pointer"
        style={{ transformStyle: "preserve-3d", willChange: "transform" }}
      >
        {layersColors.map((color, i) => (
          <div
            key={i}
            className="stack-layer absolute inset-0 rounded-2xl border border-white/20 shadow-lg backdrop-blur-md flex items-center justify-center"
            style={{
              background: color,
              transformStyle: "preserve-3d",
              willChange: "transform",
            }}
          >
            {i === layersColors.length - 1 && (
              <div className="text-center font-bold text-sm text-foreground">
                <span className="text-2xl block">🥞</span>
                Hover to Stack
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}



export function ThreeDTiltPortfolioDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelector(".tilt-card"), { rotateY: -30, opacity: 0, duration: 0.8, ease: "power3.out" })
  })

  useEffect(() => {
    const root = scope.current
    if (!root) return
    const card = root.querySelector(".tilt-card") as HTMLElement
    const layers = root.querySelectorAll(".tilt-layer")
    if (!card) return
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      gsap.to(card, { rotateY: px * 18, rotateX: -py * 18, duration: 0.4, ease: "power2.out", transformPerspective: 800 })
      layers.forEach((l, i) => {
        gsap.to(l, { x: px * (8 + i * 6), y: py * (8 + i * 6), duration: 0.4 })
      })
    }
    const leave = () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power3.out" })
      gsap.to(layers, { x: 0, y: 0, duration: 0.6 })
    }
    card.addEventListener("pointermove", move)
    card.addEventListener("pointerleave", leave)
    return () => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave) }
  }, [trigger])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh" style={{ perspective: 800 }}>
      <div className="tilt-card relative h-40 w-56 rounded-2xl border border-border/60 bg-card p-5" style={{ transformStyle: "preserve-3d" }}>
        <div className="tilt-layer absolute right-3 top-3 rounded-full bg-[var(--accent-cyan)]/20 px-2 py-0.5 text-[9px] font-bold text-[var(--accent-cyan)]">PRO</div>
        <div className="tilt-layer absolute left-5 top-5 h-12 w-12 rounded-xl" style={{ background: "linear-gradient(135deg,#0ea5e9,#6366f1)" }} />
        <div className="tilt-layer absolute bottom-5 left-5 right-5">
          <div className="text-sm font-bold text-zinc-100">Portfolio</div>
          <div className="text-[10px] text-muted-foreground">Hover to tilt</div>
        </div>
      </div>
    </div>
  )
}

export function ThreeDRotateGalleryDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const cyl = root.querySelector(".cylinder")!
    gsap.to(cyl, { rotationY: 360, duration: 12, ease: "none", repeat: -1 })
  })

  const N = 6
  const radius = 90
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh" style={{ perspective: 600 }}>
      <div className="cylinder relative" style={{ transformStyle: "preserve-3d", width: 80, height: 100 }}>
      {Array.from({ length: N }).map((_, i) => {
        const angle = (i / N) * 360
        return (
          <div
            key={i}
            className="absolute h-24 w-16 rounded-xl border border-border/60"
            style={{
              background: `linear-gradient(135deg, hsl(${i * 60}, 60%, 45%), hsl(${i * 60 + 30}, 60%, 35%))`,
              transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
              left: 0,
              top: 0,
            }}
          />
        )
      })}
      </div>
    </div>
  )
}
