'use client'

import React, { useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import * as THREE from "three"
import gsap from "gsap"
import { Sparkles, Sliders, Palette, ZoomIn, Eye } from "lucide-react"

export function ParticleSphere() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  
  // Customization States
  const [particleColor, setParticleColor] = useState("#06b6d4") // Cyan default
  const [particleSize, setParticleSize] = useState(0.04)
  const [particleCount, setParticleCount] = useState(1200)
  const [rotationSpeed, setRotationSpeed] = useState(0.2)
  const [hoverWarp, setHoverWarp] = useState(0.3)
  const [isPanelOpen, setIsPanelOpen] = useState(true)

  const particleColorRef = useRef(particleColor)
  const particleSizeRef = useRef(particleSize)
  const rotationSpeedRef = useRef(rotationSpeed)
  const hoverWarpRef = useRef(hoverWarp)

  // Keep refs in sync for WebGL loop
  useEffect(() => {
    particleColorRef.current = particleColor
  }, [particleColor])

  useEffect(() => {
    particleSizeRef.current = particleSize
  }, [particleSize])

  useEffect(() => {
    rotationSpeedRef.current = rotationSpeed
  }, [rotationSpeed])

  useEffect(() => {
    hoverWarpRef.current = hoverWarp
  }, [hoverWarp])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    // 1. Setup Three.js Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100)
    camera.position.z = 6

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)

    // 2. Create Geometry and Particle Positions
    let geometry = new THREE.BufferGeometry()
    let points: THREE.Points | null = null
    let originalPositions = new Float32Array(particleCount * 3)

    const initParticles = () => {
      if (points) {
        scene.remove(points)
        geometry.dispose()
      }

      geometry = new THREE.BufferGeometry()
      const positions = new Float32Array(particleCount * 3)
      originalPositions = new Float32Array(particleCount * 3)

      for (let i = 0; i < particleCount; i++) {
        // Uniform distribution on sphere surface
        const u = Math.random()
        const v = Math.random()
        const theta = u * 2.0 * Math.PI
        const phi = Math.acos(2.0 * v - 1.0)
        const r = 1.8 // Radius of the sphere

        const x = r * Math.sin(phi) * Math.cos(theta)
        const y = r * Math.sin(phi) * Math.sin(theta)
        const z = r * Math.cos(phi)

        positions[i * 3] = x
        positions[i * 3 + 1] = y
        positions[i * 3 + 2] = z

        originalPositions[i * 3] = x
        originalPositions[i * 3 + 1] = y
        originalPositions[i * 3 + 2] = z
      }

      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))

      const material = new THREE.PointsMaterial({
        color: new THREE.Color(particleColorRef.current),
        size: particleSizeRef.current,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })

      points = new THREE.Points(geometry, material)
      scene.add(points)
    }

    initParticles()

    // 3. Pointer/Hover setup
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, isHovering: false }
    
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      pointer.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.targetY = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
    }

    const onPointerEnter = () => {
      pointer.isHovering = true
    }

    const onPointerLeave = () => {
      pointer.isHovering = false
      pointer.targetX = 0
      pointer.targetY = 0
    }

    container.addEventListener("pointermove", onPointerMove)
    container.addEventListener("pointerenter", onPointerEnter)
    container.addEventListener("pointerleave", onPointerLeave)

    // 4. Responsive Resize
    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    window.addEventListener("resize", resize)

    // 5. Animation Render Loop
    const clock = new THREE.Clock()
    let frameId: number

    const tick = () => {
      const elapsed = clock.getElapsedTime()

      // Smooth pointer interpolation
      pointer.x += (pointer.targetX - pointer.x) * 0.08
      pointer.y += (pointer.targetY - pointer.y) * 0.08

      if (points && points.material) {
        // Sync material color and size in tick loop
        const mat = points.material as THREE.PointsMaterial
        mat.color.set(particleColorRef.current)
        mat.size = particleSizeRef.current

        // Rotating sphere base animation
        points.rotation.y = elapsed * rotationSpeedRef.current
        points.rotation.x = elapsed * (rotationSpeedRef.current * 0.4)

        // Mouse hover displacement (magnetic warp)
        const posAttr = geometry.attributes.position
        const posArray = posAttr.array as Float32Array
        const count = posAttr.count

        for (let i = 0; i < count; i++) {
          const ox = originalPositions[i * 3]
          const oy = originalPositions[i * 3 + 1]
          const oz = originalPositions[i * 3 + 2]

          const v = new THREE.Vector3(ox, oy, oz)
          v.applyEuler(points.rotation)

          // Distance between vertex and 3D pointer coordinates
          const dx = v.x - pointer.x * 2.2
          const dy = v.y - pointer.y * 2.2
          const dist = Math.sqrt(dx * dx + dy * dy)

          let force = 0
          if (dist < 1.8) {
            force = (1.0 - dist / 1.8) * hoverWarpRef.current
          }

          posArray[i * 3] = ox + (v.x * force)
          posArray[i * 3 + 1] = oy + (v.y * force)
          posArray[i * 3 + 2] = oz + (v.z * force)
        }
        posAttr.needsUpdate = true
      }

      renderer.render(scene, camera)
      frameId = requestAnimationFrame(tick)
    }

    tick()

    // 6. Cleanup
    return () => {
      window.removeEventListener("resize", resize)
      container.removeEventListener("pointermove", onPointerMove)
      container.removeEventListener("pointerenter", onPointerEnter)
      container.removeEventListener("pointerleave", onPointerLeave)
      cancelAnimationFrame(frameId)
      renderer.dispose()
      geometry.dispose()
      if (points) scene.remove(points)
    }
  }, [particleCount]) // Re-run init only if particle count changes

  const COLORS = [
    { name: "Cyan", value: "#06b6d4" },
    { name: "Emerald", value: "#10b981" },
    { name: "Rose", value: "#f43f5e" },
    { name: "Violet", value: "#8b5cf6" },
    { name: "Amber", value: "#f59e0b" },
    { name: "White", value: "#ffffff" }
  ]

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-[460px] rounded-3xl bg-[#060609] border border-white/5 overflow-hidden flex items-center justify-center select-none shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
    >
      {/* Three.js Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full pointer-events-none" />

      {/* Title tag overlay */}
      <div className="absolute top-5 left-5 z-10">
        <span className="rounded bg-cyan-950/50 border border-cyan-850 px-2 py-0.5 text-[9px] font-mono font-bold text-cyan-400">
          THREE.JS + REACT
        </span>
        <h4 className="mt-1 text-sm font-black text-white uppercase tracking-wider">Particle Matrix Sphere</h4>
        <p className="text-[10px] text-zinc-500 font-medium">Hover matrix to warp mesh coordinates.</p>
      </div>

      {/* Control Toggle Button */}
      <button
        onClick={() => setIsPanelOpen(!isPanelOpen)}
        className="absolute top-5 right-5 z-20 flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900/60 border border-white/5 text-zinc-400 hover:text-white transition-all cursor-pointer backdrop-blur-md"
      >
        <Sliders className="h-4 w-4" />
      </button>

      {/* Glassmorphic React Controller Card */}
      <AnimatePresence>
        {isPanelOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute bottom-5 right-5 left-5 md:left-auto md:w-[320px] z-10 rounded-2xl border border-white/10 bg-[#09090f]/75 p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl flex flex-col gap-4"
          >
            {/* Header */}
            <div className="flex items-center gap-1.5 border-b border-white/5 pb-2.5">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-200">
                Sphere Configuration
              </span>
            </div>

            {/* Color swatches */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                <Palette className="h-3 w-3" /> Particle Color
              </span>
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setParticleColor(c.value)}
                    style={{ backgroundColor: c.value }}
                    className={`h-5 w-5 rounded-full border cursor-pointer transition-all ${
                      particleColor === c.value
                        ? "border-white scale-110 shadow-[0_0_10px_rgba(255,255,255,0.4)]"
                        : "border-white/10 hover:border-white/40"
                    }`}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Particle size slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                <span className="flex items-center gap-1"><ZoomIn className="h-3 w-3" /> Particle Size</span>
                <span className="font-mono text-zinc-400">{particleSize.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.12"
                step="0.005"
                value={particleSize}
                onChange={(e) => setParticleSize(parseFloat(e.target.value))}
                className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            {/* Particle count selector */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider text-zinc-500">
                <span className="flex items-center gap-1"><Sliders className="h-3 w-3" /> Particle Count</span>
                <span className="font-mono text-zinc-400">{particleCount}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[600, 1200, 2000].map((count) => (
                  <button
                    key={count}
                    onClick={() => setParticleCount(count)}
                    className={`py-1 rounded-lg border text-[9px] font-mono font-bold cursor-pointer transition-all ${
                      particleCount === count
                        ? "bg-cyan-500/10 border-cyan-500 text-cyan-400"
                        : "border-white/5 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {/* Other slider params */}
            <div className="grid grid-cols-2 gap-3.5">
              {/* Rotation speed */}
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Spin Speed</span>
                <input
                  type="range"
                  min="0.0"
                  max="0.8"
                  step="0.05"
                  value={rotationSpeed}
                  onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Hover warp */}
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500">Hover Push</span>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={hoverWarp}
                  onChange={(e) => setHoverWarp(parseFloat(e.target.value))}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
export default ParticleSphere
