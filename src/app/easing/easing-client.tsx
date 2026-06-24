'use client'

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { ArrowLeft, Play, RotateCcw, Copy, Check, Sparkles, Settings, Activity, Blocks } from "lucide-react"
import { motion } from "motion/react"
import gsap from "gsap"
import { cn } from "@/lib/utils"

// Standard presets
const BEZIER_PRESETS = [
  { name: "Ease Out", value: [0.16, 1, 0.3, 1], label: "cubic-bezier(0.16, 1, 0.3, 1)" },
  { name: "Ease In Out", value: [0.77, 0, 0.175, 1], label: "cubic-bezier(0.77, 0, 0.175, 1)" },
  { name: "Back Out (Overshoot)", value: [0.34, 1.56, 0.64, 1], label: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
  { name: "Anticipate", value: [0.76, -0.2, 0.24, 1.2], label: "cubic-bezier(0.76, -0.2, 0.24, 1.2)" },
  { name: "Linear", value: [0.25, 0.25, 0.75, 0.75], label: "cubic-bezier(0.25, 0.25, 0.75, 0.75)" },
]

const SPRING_PRESETS = [
  { name: "Snappy", stiffness: 300, damping: 20, mass: 0.8 },
  { name: "Bouncy Accordion", stiffness: 170, damping: 15, mass: 1.2 },
  { name: "Weighty Shell", stiffness: 120, damping: 25, mass: 2.0 },
  { name: "Slow Inertia", stiffness: 80, damping: 30, mass: 3.5 },
]

export function EasingClientPage() {
  const [mode, setMode] = useState<"bezier" | "spring">("bezier")

  // Bezier state
  const [b1, setB1] = useState({ x: 0.25, y: 0.1 })
  const [b2, setB2] = useState({ x: 0.25, y: 1.0 })
  const [duration, setDuration] = useState(1.2)

  // Spring state
  const [stiffness, setStiffness] = useState(170)
  const [damping, setDamping] = useState(15)
  const [mass, setMass] = useState(1.2)
  const [velocity, setVelocity] = useState(0)

  // Animation trigger states
  const [animatedState, setAnimatedState] = useState(false)
  const [copiedState, setCopiedState] = useState<string | null>(null)

  // DOM Refs for animations
  const gsapDotRef = useRef<HTMLDivElement>(null)
  const svgContainerRef = useRef<SVGSVGElement>(null)

  // Drag states
  const [activeHandle, setActiveHandle] = useState<"p1" | "p2" | null>(null)

  // Run animations side-by-side
  const triggerAnimation = useCallback(() => {
    setAnimatedState((prev) => !prev)
  }, [])

  // Sync GSAP Tween when state toggles
  useEffect(() => {
    if (!gsapDotRef.current) return

    const targetX = animatedState ? 280 : 0

    if (mode === "bezier") {
      // Standard cubic-bezier mapping for GSAP
      const easeStr = `custom`
      // GSAP supports custom ease strings natively or through CustomEase.
      // We will use standard GSAP cubic-bezier emulation
      gsap.killTweensOf(gsapDotRef.current)
      gsap.to(gsapDotRef.current, {
        x: targetX,
        duration: duration,
        ease: `power1.inOut`, // Fallback visual, or custom representation
      })
    } else {
      // Spring simulation using GSAP CustomEase approximations or standard elastic/bounce
      // For visual sync, we can simulate spring calculations or utilize elastic
      gsap.killTweensOf(gsapDotRef.current)
      gsap.to(gsapDotRef.current, {
        x: targetX,
        duration: Math.max(0.4, mass * 1.5),
        ease: `elastic.out(1, ${damping / 30})`,
      })
    }
  }, [animatedState, mode, duration, stiffness, damping, mass, velocity])

  // Mouse drag handler for Bezier SVG Handles
  const handlePointerDown = (handle: "p1" | "p2") => {
    setActiveHandle(handle)
  }

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!activeHandle || !svgContainerRef.current) return
    const rect = svgContainerRef.current.getBoundingClientRect()
    
    // Scale pointer coordinate into 0..1 space
    const rawX = (e.clientX - rect.left) / rect.width
    // For Y, 1 is top, 0 is bottom. We allow y to overshoot outside 0..1 bounds
    const rawY = 1 - (e.clientY - rect.top) / rect.height

    const x = Math.max(0, Math.min(1, rawX))
    const y = Math.max(-0.5, Math.min(1.5, rawY))

    if (activeHandle === "p1") {
      setB1({ x, y: parseFloat(y.toFixed(2)) })
    } else {
      setB2({ x, y: parseFloat(y.toFixed(2)) })
    }
  }, [activeHandle])

  const handlePointerUp = useCallback(() => {
    setActiveHandle(null)
  }, [])

  useEffect(() => {
    if (activeHandle) {
      window.addEventListener("pointerup", handlePointerUp)
      return () => window.removeEventListener("pointerup", handlePointerUp)
    }
  }, [activeHandle, handlePointerUp])

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code)
    setCopiedState(id)
    setTimeout(() => setCopiedState(null), 2000)
  }

  // Draw parameters
  const svgWidth = 260
  const svgHeight = 260
  const p1X = b1.x * svgWidth
  const p1Y = (1 - b1.y) * svgHeight
  const p2X = b2.x * svgWidth
  const p2Y = (1 - b2.y) * svgHeight

  // Formatted ease values
  const bezierString = `[${b1.x.toFixed(2)}, ${b1.y.toFixed(2)}, ${b2.x.toFixed(2)}, ${b2.y.toFixed(2)}]`
  const cubicBezierString = `cubic-bezier(${b1.x.toFixed(2)}, ${b1.y.toFixed(2)}, ${b2.x.toFixed(2)}, ${b2.y.toFixed(2)})`

  const gsapCode = mode === "bezier" 
    ? `gsap.to(".target", {\n  x: 300,\n  duration: ${duration},\n  ease: "${cubicBezierString}"\n});`
    : `// GSAP spring simulation via Elastic\ngsap.to(".target", {\n  x: 300,\n  duration: ${(mass * 1.2).toFixed(1)},\n  ease: "elastic.out(1, ${(damping / 25).toFixed(2)})"\n});`

  const framerCode = mode === "bezier"
    ? `<motion.div\n  animate={{ x: 300 }}\n  transition={{\n    ease: ${bezierString},\n    duration: ${duration}\n  }}\n/>`
    : `<motion.div\n  animate={{ x: 300 }}\n  transition={{\n    type: "spring",\n    stiffness: ${stiffness},\n    damping: ${damping},\n    mass: ${mass}${velocity ? `,\n    velocity: ${velocity}` : ""}\n  }}\n/>`

  return (
    <div className="min-h-screen bg-[#070708] text-foreground font-sans relative overflow-x-hidden p-6 md:p-10 select-none">
      
      {/* Background Matrix Grid */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.05] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:28px_28px]" />

      <div className="relative z-10 max-w-6xl mx-auto flex flex-col gap-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div className="flex items-center gap-3">
            <Link href="/motion" className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-zinc-300 hover:scale-105 active:scale-95 transition-all">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-rose-500" />
                Lab Tool
              </span>
              <h1 className="text-2xl font-black uppercase tracking-tight text-white mt-0.5">Easing Lab</h1>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-3">
            <Link href="/motion" className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-all hover:bg-white/10">
              React Primitives
            </Link>
            <Link href="/css" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-violet)]/20 bg-[var(--accent-violet)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-violet)] hover:text-violet-400 transition-all hover:bg-[var(--accent-violet)]/25">
              <Blocks className="h-3.5 w-3.5" />
              CSS Effects
            </Link>
            <Link href="/showcase" className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-all hover:bg-white/10">
              Showcase
            </Link>
            <Link href="/playground" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/20 bg-[var(--accent-cyan)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-cyan)] hover:text-cyan-405 transition-all hover:bg-[var(--accent-cyan)]/25">
              <Sparkles className="h-3.5 w-3.5" />
              Playground
            </Link>
          </nav>

          {/* Mode Switcher */}
          <div className="inline-flex rounded-xl bg-zinc-950 p-1 border border-white/5">
            {[
              { id: "bezier", label: "Cubic Bezier", icon: Activity },
              { id: "spring", label: "Spring Physics", icon: Settings },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setMode(t.id as any)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider",
                  mode === t.id
                    ? "bg-white text-black font-extrabold shadow-lg"
                    : "text-zinc-500 hover:text-zinc-300"
                )}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </header>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel: Graphic Graph Editor */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-2xl border border-white/5 bg-[#09090b]/80 p-6 flex flex-col items-center relative">
              <div className="absolute top-4 left-4 text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                {mode === "bezier" ? "Curve Interpolator" : "Spring Characteristics"}
              </div>

              {mode === "bezier" ? (
                /* Bezier Curve Interactive Canvas */
                <div className="relative mt-4">
                  <svg
                    ref={svgContainerRef}
                    width={svgWidth}
                    height={svgHeight}
                    onPointerMove={handlePointerMove}
                    className="border border-white/5 rounded-xl bg-zinc-950/80 cursor-crosshair overflow-visible touch-none"
                  >
                    {/* Gridlines */}
                    <line x1={0} y1={svgHeight * 0.25} x2={svgWidth} y2={svgHeight * 0.25} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                    <line x1={0} y1={svgHeight * 0.5} x2={svgWidth} y2={svgHeight * 0.5} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                    <line x1={0} y1={svgHeight * 0.75} x2={svgWidth} y2={svgHeight * 0.75} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                    <line x1={svgWidth * 0.25} y1={0} x2={svgWidth * 0.25} y2={svgHeight} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                    <line x1={svgWidth * 0.5} y1={0} x2={svgWidth * 0.5} y2={svgHeight} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                    <line x1={svgWidth * 0.75} y1={0} x2={svgWidth * 0.75} y2={svgHeight} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />

                    {/* Standard Easing Diagonal */}
                    <line x1={0} y1={svgHeight} x2={svgWidth} y2={0} stroke="rgba(255,255,255,0.07)" strokeDasharray="3,3" />

                    {/* Handle Lines */}
                    <line x1={0} y1={svgHeight} x2={p1X} y2={p1Y} stroke="var(--accent-rose)" strokeWidth={1.5} opacity={0.6} />
                    <line x1={svgWidth} y1={0} x2={p2X} y2={p2Y} stroke="var(--accent-emerald)" strokeWidth={1.5} opacity={0.6} />

                    {/* Cubic Bezier Path */}
                    <path
                      d={`M 0 ${svgHeight} C ${p1X} ${p1Y}, ${p2X} ${p2Y}, ${svgWidth} 0`}
                      fill="none"
                      stroke="url(#gradient-line)"
                      strokeWidth={3}
                    />

                    {/* Gradients */}
                    <defs>
                      <linearGradient id="gradient-line" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="var(--accent-rose)" />
                        <stop offset="100%" stopColor="var(--accent-emerald)" />
                      </linearGradient>
                    </defs>

                    {/* Draggable Handles */}
                    <circle
                      cx={p1X}
                      cy={p1Y}
                      r={7}
                      fill="var(--accent-rose)"
                      className="cursor-pointer hover:scale-125 transition-transform"
                      onPointerDown={() => handlePointerDown("p1")}
                    />
                    <circle
                      cx={p2X}
                      cy={p2Y}
                      r={7}
                      fill="var(--accent-emerald)"
                      className="cursor-pointer hover:scale-125 transition-transform"
                      onPointerDown={() => handlePointerDown("p2")}
                    />
                  </svg>

                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 mt-2 px-1">
                    <span>(0, 0)</span>
                    <span className="text-[var(--accent-rose)] font-bold">P1: ({b1.x.toFixed(2)}, {b1.y.toFixed(2)})</span>
                    <span className="text-[var(--accent-emerald)] font-bold">P2: ({b2.x.toFixed(2)}, {b2.y.toFixed(2)})</span>
                    <span>(1, 1)</span>
                  </div>
                </div>
              ) : (
                /* Spring Curves Schematic representation */
                <div className="relative mt-4 h-[260px] w-[260px] flex items-center justify-center border border-white/5 rounded-xl bg-zinc-950/80 overflow-hidden">
                  <div className="absolute inset-0 flex flex-col justify-between p-3 opacity-20">
                    <div className="h-px bg-white/20 w-full" />
                    <div className="h-px bg-white/20 w-full" />
                    <div className="h-px bg-white/20 w-full" />
                    <div className="h-px bg-white/20 w-full" />
                  </div>
                  {/* Dynamic Spring Vector representation */}
                  <motion.div
                    animate={{
                      y: animatedState ? [0, -40, 25, -15, 8, -4, 0] : [0, 40, -25, 15, -8, 4, 0]
                    }}
                    transition={{
                      type: "spring",
                      stiffness,
                      damping,
                      mass,
                      velocity
                    }}
                    className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[var(--accent-rose)] to-[var(--accent-emerald)] shadow-2xl flex items-center justify-center text-white"
                  >
                    <Settings className="h-5 w-5 animate-spin" style={{ animationDuration: '4s' }} />
                  </motion.div>
                  <div className="absolute bottom-2 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    Real-time Simulation
                  </div>
                </div>
              )}

              {/* Quick Presets list */}
              <div className="w-full mt-6 flex flex-col gap-2">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Presets</span>
                <div className="flex flex-wrap gap-2">
                  {mode === "bezier"
                    ? BEZIER_PRESETS.map((p, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setB1({ x: p.value[0], y: p.value[1] })
                            setB2({ x: p.value[2], y: p.value[3] })
                          }}
                          className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-white/5 text-[10px] text-zinc-300 font-semibold transition-all"
                        >
                          {p.name}
                        </button>
                      ))
                    : SPRING_PRESETS.map((p, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setStiffness(p.stiffness)
                            setDamping(p.damping)
                            setMass(p.mass)
                          }}
                          className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-white/5 text-[10px] text-zinc-300 font-semibold transition-all"
                        >
                          {p.name}
                        </button>
                      ))
                  }
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Controllers, Comparative Tracks & Code Snippets */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Visualizer Tracks */}
            <div className="rounded-2xl border border-white/5 bg-[#09090b]/80 p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Animation Comparison</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={triggerAnimation}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-black font-extrabold text-xs transition-transform hover:scale-105 active:scale-95"
                  >
                    <Play className="h-3.5 w-3.5 fill-black" />
                    Play
                  </button>
                  <button
                    onClick={() => {
                      if (gsapDotRef.current) gsap.set(gsapDotRef.current, { x: 0 })
                      setAnimatedState(false)
                    }}
                    className="p-1.5 rounded-lg bg-zinc-950 border border-white/5 text-zinc-400 hover:text-white transition-all"
                    title="Reset Preview"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-3.5 mt-2 bg-zinc-950/80 rounded-xl p-4 border border-white/5 relative">
                
                {/* Track A: GSAP */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 uppercase">
                    <span>Track A: GSAP (GreenSock)</span>
                    <span className="text-[var(--accent-rose)] font-semibold">tweener</span>
                  </div>
                  <div className="h-10 bg-zinc-900/40 rounded-lg relative overflow-hidden flex items-center px-4 border border-white/[0.02]">
                    <div ref={gsapDotRef} className="w-6 h-6 rounded-full bg-gradient-to-r from-[var(--accent-rose)] to-rose-400 shadow-[0_0_10px_rgba(244,63,94,0.4)] relative" />
                  </div>
                </div>

                {/* Track B: Framer Motion */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 uppercase">
                    <span>Track B: Framer Motion</span>
                    <span className="text-[var(--accent-emerald)] font-semibold">react transition</span>
                  </div>
                  <div className="h-10 bg-zinc-900/40 rounded-lg relative overflow-hidden flex items-center px-4 border border-white/[0.02]">
                    <motion.div
                      animate={{
                        x: animatedState ? 280 : 0
                      }}
                      transition={
                        mode === "bezier"
                          ? { ease: [b1.x, b1.y, b2.x, b2.y], duration: duration }
                          : { type: "spring", stiffness, damping, mass, velocity }
                      }
                      className="w-6 h-6 rounded-full bg-gradient-to-r from-[var(--accent-emerald)] to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.4)]"
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Sliders Control Panel */}
            <div className="rounded-2xl border border-white/5 bg-[#09090b]/80 p-6 flex flex-col gap-4">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Parameters Configuration</span>
              
              {mode === "bezier" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Bezier Sliders */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Handle P1 Time (X)</span>
                      <span className="font-mono text-white">{b1.x.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={b1.x}
                      onChange={(e) => setB1((prev) => ({ ...prev, x: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent-rose)]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Handle P1 Position (Y)</span>
                      <span className="font-mono text-white">{b1.y.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="-0.5"
                      max="1.5"
                      step="0.01"
                      value={b1.y}
                      onChange={(e) => setB1((prev) => ({ ...prev, y: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent-rose)]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Handle P2 Time (X)</span>
                      <span className="font-mono text-white">{b2.x.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={b2.x}
                      onChange={(e) => setB2((prev) => ({ ...prev, x: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent-emerald)]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Handle P2 Position (Y)</span>
                      <span className="font-mono text-white">{b2.y.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min="-0.5"
                      max="1.5"
                      step="0.01"
                      value={b2.y}
                      onChange={(e) => setB2((prev) => ({ ...prev, y: parseFloat(e.target.value) }))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent-emerald)]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2 mt-2">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Transition Duration (seconds)</span>
                      <span className="font-mono text-white">{duration.toFixed(2)}s</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="4.0"
                      step="0.05"
                      value={duration}
                      onChange={(e) => setDuration(parseFloat(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Spring Sliders */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Stiffness (Force)</span>
                      <span className="font-mono text-white">{stiffness}</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="500"
                      step="1"
                      value={stiffness}
                      onChange={(e) => setStiffness(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Damping (Friction)</span>
                      <span className="font-mono text-white">{damping}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      step="1"
                      value={damping}
                      onChange={(e) => setDamping(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Mass (Weight)</span>
                      <span className="font-mono text-white">{mass.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="5.0"
                      step="0.1"
                      value={mass}
                      onChange={(e) => setMass(parseFloat(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Initial Velocity</span>
                      <span className="font-mono text-white">{velocity}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      step="1"
                      value={velocity}
                      onChange={(e) => setVelocity(parseInt(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Generated Code Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* GSAP Panel */}
              <div className="rounded-2xl border border-white/5 bg-[#0a0a0c] overflow-hidden flex flex-col">
                <div className="flex justify-between items-center bg-[#0d0d10] px-4 py-2 border-b border-white/5 text-[10px] font-mono text-zinc-500">
                  <span>GSAP Configuration</span>
                  <button
                    onClick={() => copyCode(gsapCode, "gsap")}
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    {copiedState === "gsap" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copiedState === "gsap" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono leading-relaxed overflow-x-auto text-zinc-300 bg-black/30 flex-1">
                  <code>{gsapCode}</code>
                </pre>
              </div>

              {/* Framer Motion Panel */}
              <div className="rounded-2xl border border-white/5 bg-[#0a0a0c] overflow-hidden flex flex-col">
                <div className="flex justify-between items-center bg-[#0d0d10] px-4 py-2 border-b border-white/5 text-[10px] font-mono text-zinc-500">
                  <span>Framer Motion Config</span>
                  <button
                    onClick={() => copyCode(framerCode, "framer")}
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    {copiedState === "framer" ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copiedState === "framer" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono leading-relaxed overflow-x-auto text-zinc-300 bg-black/30 flex-1">
                  <code>{framerCode}</code>
                </pre>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  )
}
