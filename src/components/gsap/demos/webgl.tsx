'use client'

import React, { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import * as THREE from "three"
import { Card } from "@/components/ui/card"

gsap.registerPlugin(ScrollTrigger)

// ==========================================
// 1. WebGL Interactive Particle Globe Demo
// ==========================================
export function WebGLParticleGlobeDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    // 1. Setup Three.js Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.z = 8

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // 2. Create Particles
    const particleCount = 1500
    const geometry = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const originalPositions = new Float32Array(particleCount * 3)

    // Distribute particles randomly on a sphere surface
    for (let i = 0; i < particleCount; i++) {
      const u = Math.random()
      const v = Math.random()
      const theta = u * 2.0 * Math.PI
      const phi = Math.acos(2.0 * v - 1.0)
      const r = 2.5 // Radius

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
    
    // Material with round particles
    const material = new THREE.PointsMaterial({
      color: 0x10b981,
      size: 0.05,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const points = new THREE.Points(geometry, material)
    scene.add(points)

    // 3. Animation state variables for GSAP
    const motionObj = {
      rotationSpeed: 0.15,
      warpStrength: 0.0,
      rippleRadius: 0.0,
      rippleStrength: 0.0,
      colorProgress: 0.0,
    }

    // 4. Pointer Interactions
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      pointer.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.targetY = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
    }

    container.addEventListener("pointermove", onPointerMove)

    // 5. GSAP Interactive Hover & Click Animations
    const hoverTl = gsap.to(motionObj, {
      warpStrength: 0.45,
      rotationSpeed: 0.6,
      duration: 0.5,
      paused: true,
      ease: "power2.out",
    })

    const enterHandler = () => hoverTl.play()
    const leaveHandler = () => {
      hoverTl.reverse()
      pointer.targetX = 0
      pointer.targetY = 0
    }
    
    const clickHandler = () => {
      // Trigger a fluid radial wave ripple
      gsap.fromTo(motionObj,
        { rippleRadius: 0.0, rippleStrength: 0.8 },
        {
          rippleRadius: 4.5,
          rippleStrength: 0.0,
          duration: 1.2,
          ease: "power2.out",
        }
      )

      // Staggered color flash
      gsap.fromTo(material.color,
        { r: 0.06, g: 0.72, b: 0.5 }, // Emerald
        {
          r: 0.9, g: 0.2, b: 0.4, // Rose
          duration: 0.3,
          yoyo: true,
          repeat: 1,
          ease: "power1.inOut",
        }
      )
    }

    container.addEventListener("pointerenter", enterHandler)
    container.addEventListener("pointerleave", leaveHandler)
    container.addEventListener("click", clickHandler)

    // 6. Responsive Sizing
    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener("resize", resize)

    // 7. Render Loop
    const clock = new THREE.Clock()
    let frameId: number

    const tick = () => {
      const elapsed = clock.getElapsedTime()

      // Smooth pointer physics
      pointer.x += (pointer.targetX - pointer.x) * 0.1
      pointer.y += (pointer.targetY - pointer.y) * 0.1

      // Auto rotation + hover acceleration
      points.rotation.y = elapsed * motionObj.rotationSpeed
      points.rotation.x = elapsed * (motionObj.rotationSpeed * 0.4)

      // Displace particles based on mouse magnetic proximity and click ripples
      const posAttr = geometry.attributes.position
      const posArray = posAttr.array as Float32Array

      for (let i = 0; i < particleCount; i++) {
        const ox = originalPositions[i * 3]
        const oy = originalPositions[i * 3 + 1]
        const oz = originalPositions[i * 3 + 2]

        // Transform original point to world rotation
        const v = new THREE.Vector3(ox, oy, oz)
        v.applyEuler(points.rotation)

        // 1. Mouse Magnetic Pull
        const dx = v.x - pointer.x * 2.5
        const dy = v.y - pointer.y * 2.5
        const dist = Math.sqrt(dx * dx + dy * dy)
        
        let force = 0
        if (dist < 2.0) {
          force = (1.0 - dist / 2.0) * motionObj.warpStrength
        }

        // 2. Click Radial Wave Ripple
        const rDist = Math.sqrt(ox * ox + oy * oy + oz * oz)
        const rippleOffset = Math.sin((rDist - motionObj.rippleRadius) * 4.0) * motionObj.rippleStrength * 0.25

        // Offset vertices
        posArray[i * 3] = ox + (v.x * force) + (ox * rippleOffset)
        posArray[i * 3 + 1] = oy + (v.y * force) + (oy * rippleOffset)
        posArray[i * 3 + 2] = oz + (v.z * force) + (oz * rippleOffset)
      }

      posAttr.needsUpdate = true
      renderer.render(scene, camera)
      frameId = requestAnimationFrame(tick)
    }
    tick()

    // 8. Clean up
    return () => {
      window.removeEventListener("resize", resize)
      container.removeEventListener("pointermove", onPointerMove)
      container.removeEventListener("pointerenter", enterHandler)
      container.removeEventListener("pointerleave", leaveHandler)
      container.removeEventListener("click", clickHandler)
      cancelAnimationFrame(frameId)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
    }
  }, [])

  return (
    <Card ref={containerRef} className="relative h-[320px] w-full overflow-hidden border-border/40 bg-zinc-950/80 backdrop-blur-md cursor-pointer flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
        <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">THREE.JS</span>
        <h4 className="mt-1 text-sm font-bold text-white uppercase tracking-wider">Magnetic Globe</h4>
        <p className="text-[10px] text-zinc-400">Hover to spin & warp. Click to trigger ripple shockwave.</p>
      </div>
    </Card>
  )
}

// ==========================================
// 2. WebGL Scroll-Driven Camera Spline Path
// ==========================================
export function WebGLCameraPathDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    // 1. Setup Three.js Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // 2. Define a 3D Spline curve for the camera
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 10),
      new THREE.Vector3(3, 1, 6),
      new THREE.Vector3(-3, -1, 2),
      new THREE.Vector3(1, 2, -2),
      new THREE.Vector3(0, 0, -6),
    ])

    // Render path guide (spline line)
    const points = curve.getPoints(50)
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
    const lineMat = new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.15 })
    const pathLine = new THREE.Line(lineGeo, lineMat)
    scene.add(pathLine)

    // 3. Create a cluster of glowing rings/particles along the tunnel
    const shapesGroup = new THREE.Group()
    const geometry = new THREE.TorusGeometry(0.5, 0.1, 8, 24)
    const material = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    })

    // Spawn 15 Torus rings staggered along the curve
    for (let i = 0; i < 15; i++) {
      const mesh = new THREE.Mesh(geometry, material)
      const t = i / 14
      const pos = curve.getPointAt(t)
      mesh.position.copy(pos)
      mesh.rotation.x = Math.random() * Math.PI
      mesh.rotation.y = Math.random() * Math.PI
      shapesGroup.add(mesh)
    }
    scene.add(shapesGroup)

    // Set initial position
    const startPos = curve.getPointAt(0)
    camera.position.copy(startPos)
    camera.lookAt(curve.getPointAt(0.1))

    // 4. GSAP ScrollTrigger to fly camera along the spline
    const animObj = { progress: 0 }
    const flyTrigger = ScrollTrigger.create({
      trigger: container,
      start: "top bottom",
      end: "bottom top",
      scrub: 1.5,
      animation: gsap.to(animObj, {
        progress: 1,
        ease: "none",
      }),
      onUpdate: (self) => {
        const p = self.progress
        // Position camera on curve
        const pos = curve.getPointAt(p)
        camera.position.copy(pos)

        // Look slightly ahead
        const lookTarget = curve.getPointAt(Math.min(p + 0.08, 1))
        camera.lookAt(lookTarget)
      }
    })

    // 5. Render Loop
    let frameId: number
    const tick = () => {
      // Gentle spin on all meshes
      shapesGroup.children.forEach((mesh, idx) => {
        mesh.rotation.y += 0.005 * (idx % 2 === 0 ? 1 : -1)
        mesh.rotation.x += 0.003
      })

      renderer.render(scene, camera)
      frameId = requestAnimationFrame(tick)
    }
    tick()

    // 6. Resize
    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener("resize", resize)

    // 7. Cleanup
    return () => {
      window.removeEventListener("resize", resize)
      flyTrigger.kill()
      cancelAnimationFrame(frameId)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
      lineGeo.dispose()
      lineMat.dispose()
    }
  }, [])

  return (
    <Card ref={containerRef} className="relative h-[320px] w-full overflow-hidden border-border/40 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
        <span className="rounded-md bg-violet-500/10 px-1.5 py-0.5 font-mono text-[9px] text-violet-400 border border-violet-500/20">SCROLLTRIGGER</span>
        <h4 className="mt-1 text-sm font-bold text-white uppercase tracking-wider">Spline Flight</h4>
        <p className="text-[10px] text-zinc-400">Scroll the viewport to guide the camera path down the 3D track.</p>
      </div>
    </Card>
  )
}

// ==========================================
// 3. WebGL Liquid Wave Displacement Plane Demo
// ==========================================
export function WebGLShaderDisplacementDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    // 1. Setup Three.js Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
    camera.position.set(0, 0, 4.5)

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // 2. Create Grid Mesh
    const gridSegments = 40
    const geometry = new THREE.PlaneGeometry(3.5, 2.2, gridSegments, gridSegments)
    
    // Store original Z positions for relative displacement
    const originalZ = new Float32Array(geometry.attributes.position.count)
    const positions = geometry.attributes.position.array as Float32Array
    for (let i = 0; i < originalZ.length; i++) {
      originalZ[i] = positions[i * 3 + 2]
    }

    const material = new THREE.MeshBasicMaterial({
      color: 0x3b82f6, // Blue
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    })

    const plane = new THREE.Mesh(geometry, material)
    plane.rotation.x = -Math.PI * 0.12
    scene.add(plane)

    // 3. Hover state configuration
    const animObj = {
      amplitude: 0.08,
      frequency: 3.5,
      speed: 1.2,
      mouseStrength: 0.0,
    }

    const hoverTl = gsap.to(animObj, {
      amplitude: 0.22,
      frequency: 6.0,
      speed: 3.0,
      mouseStrength: 0.6,
      duration: 0.6,
      paused: true,
      ease: "power2.out",
    })

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      pointer.targetX = ((e.clientX - rect.left) / rect.width) * 3.5 - 1.75
      pointer.targetY = -(((e.clientY - rect.top) / rect.height) * 2.2 - 1.1)
    }

    container.addEventListener("pointermove", onPointerMove)
    container.addEventListener("pointerenter", () => hoverTl.play())
    container.addEventListener("pointerleave", () => {
      hoverTl.reverse()
      pointer.targetX = 0
      pointer.targetY = 0
    })

    // 4. Render loop
    const clock = new THREE.Clock()
    let frameId: number

    const tick = () => {
      const elapsed = clock.getElapsedTime()
      pointer.x += (pointer.targetX - pointer.x) * 0.1
      pointer.y += (pointer.targetY - pointer.y) * 0.1

      const posAttr = geometry.attributes.position
      const posArray = posAttr.array as Float32Array
      const count = posAttr.count

      for (let i = 0; i < count; i++) {
        const x = posArray[i * 3]
        const y = posArray[i * 3 + 1]

        // Math-based sine waves + mouse distance wave
        const dx = x - pointer.x
        const dy = y - pointer.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const mouseWarp = Math.sin((dist - elapsed * 4.0) * 3.0) * animObj.mouseStrength * 0.25 / (dist + 0.5)

        const baseWave = Math.sin(x * animObj.frequency + elapsed * animObj.speed) *
                         Math.cos(y * animObj.frequency + elapsed * animObj.speed) *
                         animObj.amplitude

        posArray[i * 3 + 2] = originalZ[i] + baseWave + mouseWarp
      }

      posAttr.needsUpdate = true
      renderer.render(scene, camera)
      frameId = requestAnimationFrame(tick)
    }
    tick()

    // 5. Resize
    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener("resize", resize)

    // 6. Cleanup
    return () => {
      window.removeEventListener("resize", resize)
      container.removeEventListener("pointermove", onPointerMove)
      cancelAnimationFrame(frameId)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
    }
  }, [])

  return (
    <Card ref={containerRef} className="relative h-[320px] w-full overflow-hidden border-border/40 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
        <span className="rounded-md bg-blue-500/10 px-1.5 py-0.5 font-mono text-[9px] text-blue-400 border border-blue-500/20">WEBGL INTERACTIVE</span>
        <h4 className="mt-1 text-sm font-bold text-white uppercase tracking-wider">Liquid Mesh plane</h4>
        <p className="text-[10px] text-zinc-400">Hover cursor to generate liquid displacement wave currents.</p>
      </div>
    </Card>
  )
}

// ==========================================
// 4. WebGL Exploding Mesh Geometry Demo
// ==========================================
export function WebGLGeometryExplodeDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    // 1. Setup Three.js Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
    camera.position.z = 6

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // 2. Create Torus Knot Geometry
    const geometry = new THREE.TorusKnotGeometry(0.8, 0.28, 64, 8)
    const count = geometry.attributes.position.count
    const positions = geometry.attributes.position.array as Float32Array
    const normals = geometry.attributes.normal.array as Float32Array

    // Duplicate original positions
    const originalPositions = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i++) {
      originalPositions[i] = positions[i]
    }

    const material = new THREE.MeshBasicMaterial({
      color: 0xf43f5e, // Rose
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    })

    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    // 3. GSAP ScrollTrigger to drive vertex explosion along normal vectors
    const animObj = { explode: 0.0 }
    
    const scrollAnim = ScrollTrigger.create({
      trigger: container,
      start: "top bottom",
      end: "bottom top",
      scrub: 1.2,
      animation: gsap.fromTo(animObj,
        { explode: 0.0 },
        { explode: 1.5, ease: "none" }
      ),
      onUpdate: (self) => {
        const explodeStrength = animObj.explode

        const posAttr = geometry.attributes.position
        const posArray = posAttr.array as Float32Array

        // Displace along surface normals
        for (let i = 0; i < count; i++) {
          const nx = normals[i * 3]
          const ny = normals[i * 3 + 1]
          const nz = normals[i * 3 + 2]

          posArray[i * 3] = originalPositions[i * 3] + nx * explodeStrength
          posArray[i * 3 + 1] = originalPositions[i * 3 + 1] + ny * explodeStrength
          posArray[i * 3 + 2] = originalPositions[i * 3 + 2] + nz * explodeStrength
        }
        posAttr.needsUpdate = true
      }
    })

    // 4. Render loop
    let frameId: number
    const tick = () => {
      mesh.rotation.y += 0.005
      mesh.rotation.x += 0.003
      renderer.render(scene, camera)
      frameId = requestAnimationFrame(tick)
    }
    tick()

    // 5. Resize
    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener("resize", resize)

    // 6. Cleanup
    return () => {
      window.removeEventListener("resize", resize)
      scrollAnim.kill()
      cancelAnimationFrame(frameId)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
    }
  }, [])

  return (
    <Card ref={containerRef} className="relative h-[320px] w-full overflow-hidden border-border/40 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
        <span className="rounded-md bg-rose-500/10 px-1.5 py-0.5 font-mono text-[9px] text-rose-400 border border-rose-500/20">SCROLL DETECT</span>
        <h4 className="mt-1 text-sm font-bold text-white uppercase tracking-wider">Geometry Explode</h4>
        <p className="text-[10px] text-zinc-400">Scroll the page to split mesh vertices along normal vectors.</p>
      </div>
    </Card>
  )
}

// ==========================================
// 5. WebGL Liquid Sphere Morph Demo
// ==========================================
export function WebGLLiquidSphereDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    // 1. Setup Three.js Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50)
    camera.position.z = 5.5

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    // 2. Sphere Geometry
    const geometry = new THREE.SphereGeometry(1, 48, 48)
    const count = geometry.attributes.position.count
    const positions = geometry.attributes.position.array as Float32Array
    const normals = geometry.attributes.normal.array as Float32Array
    const originalPositions = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i++) {
      originalPositions[i] = positions[i]
    }

    const material = new THREE.MeshBasicMaterial({
      color: 0x10b981, // Emerald green
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    })

    const sphere = new THREE.Mesh(geometry, material)
    scene.add(sphere)

    // 3. GSAP variables to animate wave coefficients
    const animObj = {
      amplitude: 0.0,
      frequency: 2.0,
      speed: 1.0,
    }

    // Hover scales amplitude and spikes the sphere
    const hoverTl = gsap.to(animObj, {
      amplitude: 0.22,
      frequency: 5.0,
      speed: 2.5,
      duration: 0.5,
      paused: true,
      ease: "power2.out",
    })

    const enterHandler = () => hoverTl.play()
    const leaveHandler = () => hoverTl.reverse()

    // Clicking triggers a spring/jiggle wave
    const clickHandler = () => {
      gsap.fromTo(animObj,
        { amplitude: 0.45, frequency: 9.0 },
        {
          amplitude: 0.22,
          frequency: 5.0,
          duration: 1.0,
          ease: "elastic.out(1, 0.3)",
        }
      )
    }

    container.addEventListener("pointerenter", enterHandler)
    container.addEventListener("pointerleave", leaveHandler)
    container.addEventListener("click", clickHandler)

    // 4. Render loop
    const clock = new THREE.Clock()
    let frameId: number

    const tick = () => {
      const elapsed = clock.getElapsedTime()
      
      sphere.rotation.y = elapsed * 0.1
      sphere.rotation.x = elapsed * 0.05

      const posAttr = geometry.attributes.position
      const posArray = posAttr.array as Float32Array

      for (let i = 0; i < count; i++) {
        const ox = originalPositions[i * 3]
        const oy = originalPositions[i * 3 + 1]
        const oz = originalPositions[i * 3 + 2]

        const nx = normals[i * 3]
        const ny = normals[i * 3 + 1]
        const nz = normals[i * 3 + 2]

        // Deform vertices along normals using a 3D noise/sine wave simulation
        const wave = Math.sin(ox * animObj.frequency + elapsed * animObj.speed) *
                     Math.cos(oy * animObj.frequency + elapsed * animObj.speed) *
                     Math.sin(oz * animObj.frequency + elapsed * animObj.speed) *
                     animObj.amplitude

        posArray[i * 3] = ox + nx * wave
        posArray[i * 3 + 1] = oy + ny * wave
        posArray[i * 3 + 2] = oz + nz * wave
      }

      posAttr.needsUpdate = true
      renderer.render(scene, camera)
      frameId = requestAnimationFrame(tick)
    }
    tick()

    // 5. Resize
    const resize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener("resize", resize)

    // 6. Cleanup
    return () => {
      window.removeEventListener("resize", resize)
      container.removeEventListener("pointerenter", enterHandler)
      container.removeEventListener("pointerleave", leaveHandler)
      container.removeEventListener("click", clickHandler)
      cancelAnimationFrame(frameId)
      renderer.dispose()
      geometry.dispose()
      material.dispose()
    }
  }, [])

  return (
    <Card ref={containerRef} className="relative h-[320px] w-full overflow-hidden border-border/40 bg-zinc-950/80 backdrop-blur-md cursor-pointer flex items-center justify-center">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
        <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[9px] text-emerald-400 border border-emerald-500/20">ELASTIC CLICK</span>
        <h4 className="mt-1 text-sm font-bold text-white uppercase tracking-wider">Liquid Sphere</h4>
        <p className="text-[10px] text-zinc-400">Hover to mutate. Click to trigger elastic shape morphing ripples.</p>
      </div>
    </Card>
  )
}
