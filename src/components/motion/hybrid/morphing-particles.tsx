'use client'

import { useRef, useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { X, Sparkles, Send } from "lucide-react"
import gsap from "gsap"

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  alpha: number
  decay: number
}

export default function MorphingParticles() {
  const [isExpanded, setIsExpanded] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)
  const particlesRef = useRef<Particle[]>([])

  const spawnParticles = (cx: number, cy: number) => {
    const colors = ["#ec4899", "#f43f5e", "#10b981", "#3b82f6", "#8b5cf6", "#f59e0b"]
    const temp: Particle[] = []

    for (let i = 0; i < 70; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 1.5 + Math.random() * 4
      temp.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5, // slightly upward bias
        radius: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02,
      })
    }
    particlesRef.current = temp
  }

  // Draw loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Fit canvas size to screen
    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 400
      canvas.height = canvas.parentElement?.clientHeight || 300
    }
    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    const update = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const list = particlesRef.current

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.08 // gravity simulation
        p.alpha -= p.decay
        p.radius = Math.max(0.1, p.radius - 0.03)

        if (p.alpha <= 0 || p.radius <= 0.2) {
          list.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = p.alpha
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        // Glow effect
        ctx.shadowBlur = 8
        ctx.shadowColor = p.color
        ctx.fill()
        ctx.restore()
      }

      animationRef.current = requestAnimationFrame(update)
    }

    update()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [isExpanded])

  const handleToggle = (e: React.MouseEvent) => {
    // Spawn particles at click coordinates if expanding
    if (!isExpanded) {
      const container = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - container.left
      const clickY = e.clientY - container.top
      spawnParticles(clickX, clickY)
    }
    setIsExpanded(!isExpanded)
  }

  return (
    <div className="w-full max-w-sm h-[320px] rounded-3xl bg-zinc-950 border border-white/5 relative overflow-hidden flex flex-col items-center justify-center p-6">
      
      {/* Dynamic particles canvas background */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-10"
      />

      <AnimatePresence mode="wait">
        {!isExpanded ? (
          /* Small initial button state */
          <motion.button
            key="collapsed"
            layoutId="card-container"
            onClick={handleToggle}
            className="px-6 py-3 rounded-2xl bg-white text-black font-extrabold text-xs tracking-wider uppercase flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.15)] relative z-20"
          >
            <Sparkles className="h-4 w-4 text-purple-600 animate-pulse" />
            Burst Morph Trigger
          </motion.button>
        ) : (
          /* Expanded full details card state */
          <motion.div
            key="expanded"
            layoutId="card-container"
            className="w-full h-full bg-[#0a0a0c] border border-white/10 rounded-2xl p-5 flex flex-col justify-between text-left relative z-20"
          >
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-emerald)] animate-ping" />
                Framer Morph + GSAP Canvas Particles
              </span>
              <button
                onClick={() => setIsExpanded(false)}
                className="p-1 rounded-lg bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white transition-all"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-col gap-2 mt-4">
              <h4 className="text-md font-black text-white uppercase tracking-tight">Interactive Event Emitters</h4>
              <p className="text-[11px] text-zinc-400 font-medium leading-relaxed">
                When transitioning layout containers using Framer Motion's shared layout tree, we trigger canvas particles using GSAP's physics solvers to achieve stunning organic visuals with minimal CPU usage.
              </p>
            </div>

            <div className="mt-4 flex gap-2 w-full">
              <input
                type="text"
                placeholder="Say hello..."
                disabled
                className="flex-1 h-8 rounded-lg bg-zinc-900 border border-white/5 text-[10px] px-3 placeholder-zinc-600 focus:outline-none"
              />
              <button
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const parentRect = e.currentTarget.parentElement?.parentElement?.getBoundingClientRect()
                  if (parentRect) {
                    const cx = (rect.left + rect.width / 2) - parentRect.left
                    const cy = (rect.top + rect.height / 2) - parentRect.top
                    spawnParticles(cx, cy)
                  }
                }}
                className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg bg-[var(--accent-rose)] text-white hover:scale-105 active:scale-95 transition-transform"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
