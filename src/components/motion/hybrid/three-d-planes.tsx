'use client'

import { useRef, useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence, useScroll, useVelocity, useSpring, useTransform, useMotionValue, useMotionValueEvent, MotionValue } from "motion/react"
import { Sparkles, ArrowRight, Activity } from "lucide-react"
import { cn } from "@/lib/utils"

// Fashion images catalog for a premium boutique look
const IMAGES = [
  { id: "01", title: "ORIGIN FLUIDITY", url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop" },
  { id: "02", title: "NEON GRADIENT", url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop" },
  { id: "03", title: "BRUTALIST ARCH", url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop" },
  { id: "04", title: "ECHO TAILOR", url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop" },
  { id: "05", title: "SILENT DEPTHS", url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=600&auto=format&fit=crop" },
  { id: "06", title: "PRISM REFRACT", url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop" },
  { id: "07", title: "WARP SECTOR", url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=600&auto=format&fit=crop" },
  { id: "08", title: "CYBER TAILOR", url: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=600&auto=format&fit=crop" },
]

const GLYPHS = "XX**??@@##$$&&%%++=="

export function ScrambledText({ text, active }: { text: string; active: boolean }) {
  const [display, setDisplay] = useState("")

  useEffect(() => {
    if (!active) {
      setDisplay("")
      return
    }

    let frame = 0
    const targetLength = text.length
    const duration = 18 // frames
    let interval: any

    const run = () => {
      let res = ""
      for (let i = 0; i < targetLength; i++) {
        const progress = frame / duration
        const letterProgress = i / targetLength

        if (progress > letterProgress) {
          res += text[i]
        } else {
          res += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }
      }
      setDisplay(res)

      if (frame >= duration) {
        setDisplay(text)
        clearInterval(interval)
      }
      frame++
    }

    interval = setInterval(run, 25)
    run()

    return () => clearInterval(interval)
  }, [text, active])

  return (
    <span className="font-mono tracking-widest text-[11px] font-extrabold uppercase text-white bg-black/60 px-2 py-1 border border-white/10 rounded">
      {display}
    </span>
  )
}

interface CardProps {
  item: typeof IMAGES[0]
  index: number
  trackX: any
}

function Card({ item, index, trackX }: CardProps) {
  const [hovered, setHovered] = useState(false)
  const cardWidth = 240
  const gap = 30
  const cardX = index * (cardWidth + gap)

  const [windowWidth, setWindowWidth] = useState(1200)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWindowWidth(window.innerWidth)
    const handleResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Wrap individual card X coordinate to loop infinitely
  const x = useTransform(trackX, (tx: number) => {
    const totalSpan = 8 * 270 // 2160
    const minX = -300
    const rawX = cardX + tx
    return minX + (((rawX - minX) % totalSpan + totalSpan) % totalSpan)
  })

  // Calculate relative X position on screen (-1.5 to 1.5)
  const relX = useTransform(x, (wx: number) => {
    const viewportX = wx + cardWidth / 2
    return (viewportX - windowWidth / 2) / (windowWidth / 2)
  })

  // Spring hovered depth override
  const hoverSpring = useSpring(hovered ? 120 : 0, { stiffness: 150, damping: 20 })

  // Derived 3D transform components
  const baseRotateY = useTransform(relX, [-1.2, 1.2], [-35, 35])
  const baseZ = useTransform(relX, [-1.2, 0, 1.2], [-140, 0, -140])
  const skewX = useTransform(relX, [-1.2, 1.2], [4, -4])

  // Track velocity of the track scroll
  const velocity = useVelocity(trackX)
  const smoothedVelocity = useSpring(velocity, { stiffness: 90, damping: 22 })
  const velocityWarp = useTransform(smoothedVelocity, [-3000, 3000], [-25, 25])

  // Dynamic values combining cylinder curve + velocity bend
  const rotateY = useTransform([baseRotateY, velocityWarp], ([br, vw]) => (br as number) + (vw as number))
  const translateZ = useTransform([baseZ, hoverSpring], ([bz, hs]) => (bz as number) + (hs as number))
  const scale = useTransform(hoverSpring, [0, 120], [1.0, 1.08])

  return (
    <motion.div
      style={{
        x,
        rotateY,
        z: translateZ,
        skewX,
        scale,
        transformStyle: "preserve-3d",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="absolute top-0 w-[240px] h-[340px] cursor-grab active:cursor-grabbing origin-center select-none"
    >
      {/* Floating index label above card */}
      <span className="absolute -top-7 left-2 font-mono text-[10px] text-zinc-600 font-bold">
        {item.id}
      </span>

      {/* Card Body */}
      <div className="relative w-full h-full rounded-2xl overflow-hidden border border-white/10 bg-zinc-900 group shadow-2xl flex flex-col justify-end">
        {/* Glow edge highlight */}
        <div className="absolute inset-0 z-20 border border-white/5 group-hover:border-white/20 transition-all pointer-events-none rounded-2xl" />

        {/* Image layer */}
        <img
          src={item.url}
          alt={item.title}
          draggable="false"
          className="absolute inset-0 w-full h-full object-cover z-0 filter brightness-[0.75] group-hover:brightness-[0.9] group-hover:scale-105 transition-all duration-700"
        />

        {/* Gradient shadow overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent z-10" />

        {/* Scrambled Text on hover */}
        <div className="absolute bottom-6 left-5 right-5 z-30 min-h-[25px] flex items-center justify-start">
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 6, filter: "blur(2px)" }}
                transition={{ duration: 0.18 }}
              >
                <ScrambledText text={item.title} active={hovered} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}

export function ThreeDPlanes({ isMini = false, customScrollProgress }: { isMini?: boolean; customScrollProgress?: MotionValue<number> }) {
  const containerRef = useRef<HTMLDivElement>(null)
  
  // Custom scroll tracking motion values
  const trackX = useMotionValue(0)
  const [windowWidth, setWindowWidth] = useState(1200)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWindowWidth(window.innerWidth)
    const handleResize = () => setWindowWidth(window.innerWidth)
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Sync window scroll progress to trackX
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  })

  // Spacing width parameters
  const cardWidth = 240
  const gap = 30
  const totalTrackWidth = IMAGES.length * (cardWidth + gap) - gap

  // local virtual scroll progress for isMini preview frame
  const virtualScroll = useMotionValue(0.15)

  useEffect(() => {
    if (!isMini) return
    const el = containerRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      virtualScroll.set(virtualScroll.get() + e.deltaY * 0.0002)
    }

    el.addEventListener("wheel", handleWheel, { passive: false })
    return () => el.removeEventListener("wheel", handleWheel)
  }, [isMini])

  const rawProgress = (isMini ? virtualScroll : (customScrollProgress || scrollYProgress)) as MotionValue<number>
  const progress = useSpring(rawProgress, { stiffness: 90, damping: 28, mass: 0.4 })

  useMotionValueEvent(progress, "change", (latest: number) => {
    const totalSpan = 8 * 270 // 2160
    const targetX = -latest * totalSpan * 1
    trackX.set(targetX)
  })

  // Handle Drag/Pan gesture
  const onPan = (event: any, info: any) => {
    const nextX = trackX.get() + info.delta.x * 1.15
    trackX.set(nextX)
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full bg-[#050506] flex flex-col justify-start overflow-visible",
        isMini ? "h-[380px] rounded-2xl border border-white/5 py-4" : "h-[150vh]"
      )}
    >
      {/* Sticky Inner Frame */}
      <div className={cn(
        "w-full flex flex-col justify-center overflow-hidden",
        isMini ? "relative h-full" : "sticky top-0 h-screen"
      )}>
        
        {/* Left Side Labeling */}
        {!isMini && (
          <div className="absolute top-24 left-8 md:left-16 z-20 flex flex-col items-start text-left max-w-sm pointer-events-none">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-rose)] animate-ping" />
              3D Velocity Planes
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-white leading-none tracking-tighter uppercase mt-2">
              HERITAGE FW26<br/>
              COLLECTION<span className="text-[var(--accent-rose)] font-light font-mono text-2xl ml-1">({IMAGES.length})</span>
            </h2>
            <p className="text-[11px] text-zinc-500 font-medium mt-3 leading-relaxed">
              Move mouse/pan horizontally or scroll the window to watch the gallery bend and ripple with velocity-linked 3D distortion.
            </p>
          </div>
        )}

        {/* 3D Scene Wrapper */}
        <motion.div
          className="w-full relative h-[380px] select-none"
          onPan={isMini ? undefined : onPan}
          style={{
            perspective: 1200,
            perspectiveOrigin: "50% 50%",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Scrollable Horizontal Track */}
          <motion.div
            style={{
              transformStyle: "preserve-3d",
            }}
            className="absolute inset-0 flex items-center"
          >
            {IMAGES.map((item, idx) => (
              <Card
                key={item.id}
                item={item}
                index={idx}
                trackX={trackX}
              />
            ))}
          </motion.div>
        </motion.div>

        {/* Bottom Surf Prompt */}
        {!isMini && (
          <div className="absolute bottom-12 right-12 flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-zinc-500 pointer-events-none">
            <span>Scroll to surf</span>
            <ArrowRight className="h-3 w-3 text-zinc-500 animate-pulse" />
          </div>
        )}

      </div>
    </div>
  )
}
export default ThreeDPlanes
