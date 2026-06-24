'use client'

import { useRef, useState, useEffect } from "react"
import { motion, AnimatePresence } from "motion/react"
import { Menu, X, ArrowRight, Settings, User, Bell, Shield, Info } from "lucide-react"
import gsap from "gsap"

export default function GooeyMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const pathRef = useRef<SVGPathElement>(null)
  
  // Path variables
  const width = 280
  const height = 400

  useEffect(() => {
    if (!pathRef.current) return

    if (isOpen) {
      // Tween the control point x coordinate to morph the SVG border gooey/elastic
      const targetObj = { x: width }
      gsap.killTweensOf(targetObj)
      gsap.to(targetObj, {
        x: width, // end point
        duration: 0.8,
        ease: "elastic.out(1, 0.45)",
        onUpdate: () => {
          if (pathRef.current) {
            // Draw path with gooey bubble morph
            // M 0 0 L 280 0 Q {gooeyPoint} 200 280 400 L 0 400 Z
            const gooeyX = width + (targetObj.x - width) * 2.8
            pathRef.current.setAttribute(
              "d",
              `M 0 0 L ${width} 0 Q ${gooeyX} 200 ${width} ${height} L 0 ${height} Z`
            )
          }
        }
      })
      
      // Let's do a quick stretch bump first
      gsap.fromTo(
        targetObj,
        { x: width + 100 },
        {
          x: width,
          duration: 0.85,
          ease: "elastic.out(1, 0.45)",
          onUpdate: () => {
            if (pathRef.current) {
              const gooeyX = targetObj.x
              pathRef.current.setAttribute(
                "d",
                `M 0 0 L ${width} 0 Q ${gooeyX} 200 ${width} ${height} L 0 ${height} Z`
              )
            }
          }
        }
      )
    } else {
      // Straight border when closed
      if (pathRef.current) {
        pathRef.current.setAttribute(
          "d",
          `M 0 0 L ${width} 0 Q ${width} 200 ${width} ${height} L 0 ${height} Z`
        )
      }
    }
  }, [isOpen])

  return (
    <div className="w-full max-w-sm h-[320px] rounded-3xl bg-zinc-950 border border-white/5 relative overflow-hidden flex flex-col items-center justify-center p-6">
      
      {/* Menu Toggle Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        className="px-5 py-3 rounded-2xl bg-zinc-900 border border-white/5 hover:border-white/10 text-zinc-300 font-extrabold text-xs tracking-wider uppercase flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform"
      >
        <Menu className="h-4 w-4" />
        Open Organic Drawer
      </button>

      {/* Slide-out Overlay drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="absolute inset-0 z-30 flex">
            {/* Backdrop Blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10"
            />

            {/* Menu container */}
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 180, damping: 22, mass: 0.9 }}
              className="relative w-[280px] h-full z-20"
            >
              {/* Gooey SVG Path shape */}
              <svg className="absolute inset-0 w-[400px] h-full pointer-events-none fill-[#0a0a0c]">
                <path ref={pathRef} />
              </svg>

              {/* Menu content layer */}
              <div className="relative z-30 p-6 h-full flex flex-col justify-between text-left text-zinc-100">
                <div className="flex flex-col gap-6">
                  
                  {/* Header */}
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-amber)] animate-pulse" />
                      Gooey Morph Boundary
                    </span>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-1 rounded-lg bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white transition-all"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Menu list */}
                  <nav className="flex flex-col gap-1.5">
                    {[
                      { label: "Account Profile", icon: User },
                      { label: "Alert Notification", icon: Bell },
                      { label: "Security & Access", icon: Shield },
                      { label: "General Settings", icon: Settings },
                      { label: "Application Info", icon: Info },
                    ].map((item, idx) => (
                      <motion.button
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + idx * 0.05, type: "spring", stiffness: 150, damping: 18 }}
                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/[0.03] transition-all group text-left"
                      >
                        <item.icon className="h-4 w-4 text-[var(--accent-amber)] group-hover:scale-110 transition-transform" />
                        <span className="flex-1">{item.label}</span>
                        <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </motion.button>
                    ))}
                  </nav>
                </div>

                {/* Footer description */}
                <div className="text-[10px] text-zinc-600 font-medium">
                  Boundary morph animated via GSAP on opening updates.
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
