'use client'

import { useRef, useState, useEffect } from "react"
import { motion, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring, MotionValue } from "motion/react"
import { ArrowDown } from "lucide-react"
import { ScrambledText } from "./three-d-planes"
import { cn } from "@/lib/utils"

const IMAGES = [
    { id: "01", title: "SILHOUETTE CONTRAST", url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop" },
    { id: "02", title: "CONCRETE FORMS", url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=600&auto=format&fit=crop" },
    { id: "03", title: "MINIMAL DESIGN", url: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop" },
    { id: "04", title: "CHROME SHELL", url: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop" },
    { id: "05", title: "SAND DESERT", url: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=600&auto=format&fit=crop" },
    { id: "06", title: "GLASS STRUCTURE", url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop" },
    { id: "07", title: "DENIM RETRO", url: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=600&auto=format&fit=crop" },
    { id: "08", title: "URBAN CYBER", url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=600&auto=format&fit=crop" },
]

const CARD_W = 240
const CARD_H = 340
const Z_SPACING = 210     // tight gap so the cards trail right behind each other
const WAVE_AMP = 210      // how far the snake swings side to side
const WAVE_FREQ = 0.0058  // how many wiggles over depth (bigger = more S-curves)
const VERT_AMP = 55       // gentle rise/dip of the body
const RAD2DEG = 180 / Math.PI

interface DominoCardProps {
    item: typeof IMAGES[0]
    index: number
    trackZ: any
}

function DominoCard({ item, index, trackZ }: DominoCardProps) {
    const [hovered, setHovered] = useState(false)

    const cardZBase = -index * Z_SPACING

    // World-space depth of this card. The whole chain shares one frozen path,
    // so as trackZ slides everything forward, each card walks the path the one
    // ahead just left — wrapped to loop infinitely.
    const z = useTransform(trackZ, (t: number) => {
        const totalSpan = 8 * Z_SPACING // 1680
        const maxZ = 200
        const minZ = maxZ - totalSpan // -1480
        const rawZ = t + cardZBase
        return minZ + (((rawZ - minZ) % totalSpan + totalSpan) % totalSpan)
    })

    // Lateral + vertical position are functions of DEPTH, not of index.
    const x = useTransform(z, (zz) => Math.sin(zz * WAVE_FREQ) * WAVE_AMP)
    const y = useTransform(z, (zz) => Math.cos(zz * WAVE_FREQ * 0.6) * VERT_AMP)

    // Slope of the path = tangent direction. Drives the "facing" (yaw) and the
    // bank/lean (roll) so each card leans into the curve like a falling domino.
    const rotateY = useTransform(z, (zz) => {
        const slope = WAVE_FREQ * WAVE_AMP * Math.cos(zz * WAVE_FREQ)
        return Math.atan(slope) * RAD2DEG * 0.85
    })
    const rotateZ = useTransform(z, (zz) => {
        const slope = WAVE_FREQ * WAVE_AMP * Math.cos(zz * WAVE_FREQ)
        return -slope * 14
    })

    // Materialize from the deep, dissolve as it rushes past the camera.
    const opacity = useTransform(z, [-2000, -1500, 200, 500], [0, 1, 1, 0])

    // Hover lift on a spring — kept off the CSS transition pipeline.
    const scale = useSpring(1, { stiffness: 300, damping: 22 })
    useEffect(() => {
        scale.set(hovered ? 1.05 : 1)
    }, [hovered, scale])

    return (
        <motion.div
            style={{
                x,
                y,
                z,
                rotateX: -8,      // steady forward lean = the "leaning domino" character
                rotateY,
                rotateZ,
                scale,
                opacity,
                marginLeft: -CARD_W / 2,
                marginTop: -CARD_H / 2,
                transformStyle: "preserve-3d",
                willChange: "transform, opacity",
                backfaceVisibility: "hidden",
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="absolute top-1/2 left-1/2 w-[240px] h-[340px] origin-center select-none"
        >
            {/* Floating index */}
            <span className="absolute -top-7 left-2 font-mono text-[10px] text-zinc-600 font-bold">
                {item.id}
            </span>

            {/* Card body wrapper */}
            <div className="relative w-full h-full rounded-2xl overflow-hidden border border-white/5 bg-zinc-900 shadow-2xl flex flex-col justify-end group">
                <div className="absolute inset-0 z-20 border border-white/5 group-hover:border-white/20 transition-colors pointer-events-none rounded-2xl" />

                {/* Fashion Image */}
                <img
                    src={item.url}
                    alt={item.title}
                    draggable="false"
                    className="absolute inset-0 w-full h-full object-cover z-0 filter brightness-[0.7] group-hover:brightness-[0.85] group-hover:scale-105 transition-[filter,transform] duration-500"
                />

                {/* Darkness gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent z-10" />

                {/* Scrambled Text reveal on hover */}
                <div className="absolute bottom-6 left-5 right-5 z-30 min-h-[25px] flex items-center justify-start">
                    <AnimatePresence>
                        {hovered && (
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                transition={{ duration: 0.15 }}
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

export function ThreeDSnake({ isMini = false, customScrollProgress }: { isMini?: boolean; customScrollProgress?: MotionValue<number> }) {
    const containerRef = useRef<HTMLDivElement>(null)

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"],
    })

    const totalDepth = (IMAGES.length - 1) * Z_SPACING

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
    }, [isMini, virtualScroll])

    // Smooth the raw scroll so the slither eases instead of snapping.
    const rawProgress = (isMini ? virtualScroll : (customScrollProgress || scrollYProgress)) as MotionValue<number>
    const progress = useSpring(rawProgress, { stiffness: 90, damping: 28, mass: 0.4 })

    // Slide the whole snake forward (toward the viewer) across the scroll range, looping 1 time.
    const trackZ = useTransform(progress, (p) => p * (totalDepth + Z_SPACING) * 1)

    return (
        <div
            ref={containerRef}
            className={cn(
                "relative w-full bg-[#050506] overflow-hidden border-t border-white/5",
                isMini ? "h-[420px] rounded-2xl border border-white/5" : "h-[300vh]"
            )}
        >
            {/* Sticky Frame */}
            <div className={cn(
                "w-full overflow-hidden",
                isMini ? "relative h-full" : "sticky top-0 h-screen"
            )}>

                {/* Decorative vanishing-point glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vmin] h-[40vmin] rounded-full bg-[var(--accent-violet)]/5 blur-3xl z-0 pointer-events-none" />

                {/* Header Description */}
                {!isMini && (
                    <div className="absolute top-24 left-8 md:left-16 z-20 flex flex-col items-start text-left max-w-sm pointer-events-none">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-violet)] animate-pulse" />
                            3D Scrolling Ribbon Snake
                        </span>
                        <h2 className="text-4xl md:text-5xl font-black text-white leading-none tracking-tighter uppercase mt-2">
                            DOMINO<br />
                            SNAKE<span className="text-[var(--accent-violet)] font-light font-mono text-2xl ml-1">({IMAGES.length})</span>
                        </h2>
                        <p className="text-[11px] text-zinc-500 font-medium mt-3 leading-relaxed">
                            The cards trail single-file along a frozen wave and slither toward you as you scroll — each one following the exact path of the card ahead.
                        </p>
                    </div>
                )}

                {/* 3D Scene Wrapper */}
                <div
                    className="w-full h-full relative select-none z-10"
                    style={{
                        perspective: 1000,
                        perspectiveOrigin: "50% 50%",
                        transformStyle: "preserve-3d",
                    }}
                >
                    <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
                        {IMAGES.map((item, idx) => (
                            <DominoCard
                                key={item.id}
                                item={item}
                                index={idx}
                                trackZ={trackZ}
                            />
                        ))}
                    </div>
                </div>

                {/* Bottom Scroll Prompt */}
                {!isMini && (
                    <div className="absolute bottom-12 right-12 flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-zinc-500 pointer-events-none">
                        <span>Scroll to slither</span>
                        <ArrowDown className="h-3 w-3 text-zinc-500 animate-pulse" />
                    </div>
                )}

            </div>
        </div>
    )
}

export default ThreeDSnake