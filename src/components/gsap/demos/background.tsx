'use client'

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useDemo, type DemoProps } from "./shared"

gsap.registerPlugin(ScrollTrigger)

/* ---------- 1. Floating Glass Orbs ---------- */
export function BackgroundFloatingOrbsDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const orbs = root.querySelectorAll(".bg-orb")
    orbs.forEach((orb) => {
      gsap.to(orb, {
        x: "random(-24, 24)",
        y: "random(-24, 24)",
        duration: "random(5, 7)",
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      })
    })
  })

  // Pointer move effect for subtle interactive offset
  useEffect(() => {
    const root = scope.current
    if (!root) return
    const orbs = root.querySelectorAll(".bg-orb")

    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect()
      const xp = (e.clientX - rect.left) / rect.width - 0.5
      const yp = (e.clientY - rect.top) / rect.height - 0.5

      gsap.to(orbs, {
        xPercent: xp * 25,
        yPercent: yp * 25,
        duration: 1.2,
        stagger: 0.05,
        ease: "power2.out",
      })
    }

    root.addEventListener("pointermove", onMove)
    return () => root.removeEventListener("pointermove", onMove)
  }, [])

  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-grid flex items-center justify-center">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="bg-orb absolute h-16 w-16 rounded-full bg-[var(--accent-rose)]/25 blur-md" style={{ left: "20%", top: "25%" }} />
        <div className="bg-orb absolute h-20 w-20 rounded-full bg-[var(--accent-violet)]/20 blur-lg" style={{ right: "15%", bottom: "20%" }} />
        <div className="bg-orb absolute h-14 w-14 rounded-full bg-[var(--accent-amber)]/20 blur-md" style={{ left: "45%", bottom: "30%" }} />
      </div>
      <div className="relative z-10 text-center text-xs font-semibold text-muted-foreground pointer-events-none">
        Move mouse to float blobs
      </div>
    </div>
  )
}

/* ---------- 2. Scroll Mesh Gradient ---------- */
export function BackgroundScrollGradientDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const bg = root.querySelector(".gradient-mesh-bg") as HTMLElement
    gsap.fromTo(
      bg,
      {
        background: "linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(244,63,94,0.1) 50%, rgba(16,185,129,0.1) 100%)",
        scale: 1,
      },
      {
        background: "linear-gradient(315deg, rgba(16,185,129,0.3) 0%, rgba(99,102,241,0.25) 50%, rgba(244,63,94,0.3) 100%)",
        scale: 1.18,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      }
    )
  })

  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-grid flex items-center justify-center">
      <div className="gradient-mesh-bg absolute inset-0 transition-transform origin-center" />
      <div className="relative z-10 text-center text-xs font-semibold text-muted-foreground pointer-events-none">
        Scroll page to warp colors
      </div>
    </div>
  )
}

/* ---------- 3. Ticker Constellation Web ---------- */
export function BackgroundConstellationDemo({ trigger }: DemoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()

    const count = 18
    const particles: { x: number; y: number; vx: number; vy: number; r: number }[] = []
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 2 + 1,
      })
    }

    let mouse = { x: -9999, y: -9999 }
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }
    const onLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }
    canvas.addEventListener("mousemove", onMove)
    canvas.addEventListener("mouseleave", onLeave)

    const update = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = "rgba(16, 185, 129, 0.7)"
      ctx.strokeStyle = "rgba(16, 185, 129, 0.15)"
      ctx.lineWidth = 1

      particles.forEach((p, i) => {
        p.x += p.vx
        p.y += p.vy

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()

        if (mouse.x > 0) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 50) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(mouse.x, mouse.y)
            ctx.stroke()
          }
        }

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          const dx = p.x - p2.x
          const dy = p.y - p2.y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 40) {
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()
          }
        }
      })
    }

    gsap.ticker.add(update)

    return () => {
      gsap.ticker.remove(update)
      canvas.removeEventListener("mousemove", onMove)
      canvas.removeEventListener("mouseleave", onLeave)
    }
  }, [trigger])

  return (
    <div className="relative h-full w-full overflow-hidden bg-mesh flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="relative z-10 text-center text-xs font-semibold text-muted-foreground pointer-events-none">
        Hover to attract webs
      </div>
    </div>
  )
}
