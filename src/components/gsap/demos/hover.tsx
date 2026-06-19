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
