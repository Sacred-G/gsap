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
