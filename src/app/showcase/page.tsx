'use client'

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowLeft, Zap, Shuffle, ChevronDown } from "lucide-react"
import { ThreeDPlanes } from "@/components/motion/hybrid/three-d-planes"
import { ThreeDWave } from "@/components/motion/hybrid/three-d-wave"
import { ThreeDRollercoaster } from "@/components/motion/hybrid/three-d-rollercoaster"
import { ThreeDSnake } from "@/components/motion/hybrid/three-d-snake"
import { useMotionValue } from "motion/react"

gsap.registerPlugin(ScrollTrigger)

export default function ShowcasePage() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const heroRef = useRef<HTMLDivElement | null>(null)
  const parallaxRef = useRef<HTMLDivElement | null>(null)
  const columnsRef = useRef<HTMLDivElement | null>(null)
  const textWipeRef = useRef<HTMLDivElement | null>(null)
  const layeredCardRef = useRef<HTMLDivElement | null>(null)
  const zoomSectionRef = useRef<HTMLDivElement | null>(null)
  const slideRevealRef = useRef<HTMLDivElement | null>(null)
  const horizontalRef = useRef<HTMLDivElement | null>(null)
  const pathTraceRef = useRef<HTMLDivElement | null>(null)
  const cardsStackRef = useRef<HTMLDivElement | null>(null)
  const tunnelSectionRef = useRef<HTMLDivElement | null>(null)
  const flyingCardsRef = useRef<HTMLDivElement | null>(null)
  const outroRef = useRef<HTMLDivElement | null>(null)
  const planesSectionRef = useRef<HTMLDivElement | null>(null)
  const waveSectionRef = useRef<HTMLDivElement | null>(null)
  const rollercoasterSectionRef = useRef<HTMLDivElement | null>(null)
  const snakeSectionRef = useRef<HTMLDivElement | null>(null)
  
  const planesScrollProgress = useMotionValue(0)
  const waveScrollProgress = useMotionValue(0)
  const rollercoasterScrollProgress = useMotionValue(0)
  const snakeScrollProgress = useMotionValue(0)
  
  const [scrollProgress, setScrollProgress] = useState(0)
  const [accentColor, setAccentColor] = useState<"emerald" | "rose" | "violet">("emerald")
  const [scrubValue, setScrubValue] = useState(1.5)
  const [showGrid, setShowGrid] = useState(true)

  // 1. Hover 3D perspective tilt effect for Section 05: Layered 3D Depth Stack
  useEffect(() => {
    const section = layeredCardRef.current
    if (!section) return
    
    const layers = section.querySelectorAll(".depth-layer")
    
    const handleMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      
      const nx = x / (rect.width / 2)
      const ny = y / (rect.height / 2)
      
      layers.forEach((layer) => {
        const factor = parseFloat(layer.getAttribute("data-depth-factor") || "1")
        gsap.to(layer, {
          rotateY: nx * 14 * factor,
          rotateX: -ny * 14 * factor,
          x: nx * 22 * factor,
          y: ny * 22 * factor,
          duration: 0.5,
          ease: "power2.out",
          overwrite: "auto",
        })
      })
    }
    
    const handleMouseLeave = () => {
      layers.forEach((layer) => {
        gsap.to(layer, {
          rotateY: 0,
          rotateX: 0,
          x: 0,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          overwrite: "auto",
        })
      })
    }
    
    section.addEventListener("mousemove", handleMouseMove)
    section.addEventListener("mouseleave", handleMouseLeave)
    
    return () => {
      section.removeEventListener("mousemove", handleMouseMove)
      section.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [])

  // 2. Master ScrollTrigger Timeline Init Loop
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Hero Entrance
      const titleChars = heroRef.current?.querySelectorAll(".hero-char")
      if (titleChars) {
        gsap.fromTo(
          titleChars,
          { opacity: 0, y: 50, filter: "blur(10px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.1,
            stagger: 0.05,
            ease: "power4.out",
          }
        )
      }

      const heroBlobs = heroRef.current?.querySelectorAll(".hero-blob")
      if (heroBlobs && heroBlobs.length > 0) {
        gsap.fromTo(
          heroBlobs,
          { scale: 0.5, opacity: 0 },
          { scale: 1, opacity: 0.25, duration: 1.6, stagger: 0.15, ease: "elastic.out(1, 0.75)" }
        )
      }

      gsap.fromTo(
        [".nav-btn", ".hero-subtitle", ".hero-arrow"],
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.8, stagger: 0.12, ease: "power3.out" }
      )

      // Section 02: Layered Parallax Scroll
      const pSection = parallaxRef.current
      if (pSection) {
        const pBg = pSection.querySelector(".p-bg")
        if (pBg) {
          gsap.to(pBg, {
            yPercent: -20,
            ease: "none",
            scrollTrigger: {
              trigger: pSection,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          })
        }

        const pMid = pSection.querySelector(".p-mid")
        if (pMid) {
          gsap.to(pMid, {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: pSection,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          })
        }

        const contentBox = pSection.querySelector(".p-content")
        if (contentBox) {
          gsap.fromTo(
            contentBox,
            { opacity: 0, x: -80, scale: 0.95 },
            {
              opacity: 1,
              x: 0,
              scale: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: contentBox,
                start: "top 80%",
                end: "bottom 30%",
                toggleActions: "play reverse play reverse",
              },
            }
          )
        }
      }

      // Section 03: Asymmetrical Columns (Velocity Skew)
      const colsSec = columnsRef.current
      if (colsSec) {
        const colLeft = colsSec.querySelector(".col-left")
        const colRight = colsSec.querySelector(".col-right")
        const cards = colsSec.querySelectorAll(".col-card")
        
        if (colLeft && colRight) {
          gsap.fromTo(colLeft,
            { yPercent: 12 },
            {
              yPercent: -12,
              ease: "none",
              scrollTrigger: {
                trigger: colsSec,
                start: "top bottom",
                end: "bottom top",
                scrub: scrubValue,
              }
            }
          )
          gsap.fromTo(colRight,
            { yPercent: -12 },
            {
              yPercent: 12,
              ease: "none",
              scrollTrigger: {
                trigger: colsSec,
                start: "top bottom",
                end: "bottom top",
                scrub: scrubValue,
              }
            }
          )
        }

        if (cards && cards.length > 0) {
          let proxy = { skew: 0 }
          let skewSetter = gsap.quickSetter(cards, "skewY", "deg")
          let clamp = gsap.utils.clamp(-6, 6)
          
          ScrollTrigger.create({
            trigger: colsSec,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              let skew = clamp(self.getVelocity() / -400)
              if (Math.abs(skew) > Math.abs(proxy.skew)) {
                proxy.skew = skew
                gsap.to(proxy, {
                  skew: 0,
                  duration: 0.8,
                  ease: "power3.out",
                  overwrite: "auto",
                  onUpdate: () => skewSetter(proxy.skew)
                })
              }
            }
          })
        }
      }

      // Section 04: Scroll Text-Mask Wipe
      const wipeSec = textWipeRef.current
      if (wipeSec) {
        const wipeReveal = wipeSec.querySelector(".wipe-reveal")
        if (wipeReveal) {
          gsap.to(wipeReveal, {
            clipPath: "inset(0 0% 0 0)",
            ease: "none",
            scrollTrigger: {
              trigger: wipeSec,
              start: "top top",
              end: "+=120%",
              pin: true,
              scrub: scrubValue,
            }
          })
        }
      }

      // Section 05: Layered 3D Depth Stack (Vertical shift)
      const layeredSec = layeredCardRef.current
      if (layeredSec) {
        const lBack = layeredSec.querySelector(".layer-back")
        const lMid = layeredSec.querySelector(".layer-mid")
        const lFront = layeredSec.querySelector(".layer-front")
        
        if (lBack) {
          gsap.fromTo(lBack, { yPercent: 18 }, {
            yPercent: -18,
            ease: "none",
            scrollTrigger: {
              trigger: layeredSec,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubValue,
            }
          })
        }
        if (lMid) {
          gsap.fromTo(lMid, { yPercent: 6 }, {
            yPercent: -6,
            ease: "none",
            scrollTrigger: {
              trigger: layeredSec,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubValue,
            }
          })
        }
        if (lFront) {
          gsap.fromTo(lFront, { yPercent: -4 }, {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: layeredSec,
              start: "top bottom",
              end: "bottom top",
              scrub: scrubValue,
            }
          })
        }
      }

      // Section 06: Cinematic Mask Zoom
      const zSection = zoomSectionRef.current
      if (zSection) {
        const zoomContainer = zSection.querySelector(".zoom-container")
        const zoomText = zSection.querySelector(".zoom-text")
        if (zoomContainer && zoomText) {
          gsap.timeline({
            scrollTrigger: {
              trigger: zSection,
              start: "top top",
              end: "+=120%",
              pin: true,
              scrub: scrubValue,
            }
          })
          .fromTo(zoomContainer,
            { width: "320px", height: "200px", borderRadius: "24px" },
            { width: "100vw", height: "100vh", borderRadius: "0px", ease: "none" }
          )
          .fromTo(zoomText,
            { opacity: 0, y: 40, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, ease: "power2.out" },
            "-=0.4"
          )
        }
      }

      // Section 07: Horizontal Slide Reveal
      const slideSec = slideRevealRef.current
      if (slideSec) {
        const leftCurtain = slideSec.querySelector(".curtain-left")
        const rightCurtain = slideSec.querySelector(".curtain-right")
        const revealContent = slideSec.querySelector(".reveal-content")
        
        if (leftCurtain && rightCurtain && revealContent) {
          gsap.timeline({
            scrollTrigger: {
              trigger: slideSec,
              start: "top top",
              end: "+=130%",
              pin: true,
              scrub: scrubValue,
            }
          })
          .to(leftCurtain, { xPercent: -101, ease: "power1.inOut" }, 0)
          .to(rightCurtain, { xPercent: 101, ease: "power1.inOut" }, 0)
          .fromTo(revealContent,
            { opacity: 0, scale: 0.88 },
            { opacity: 1, scale: 1, ease: "power2.out" },
            0.15
          )
        }
      }

      // Section 08: Pinned Horizontal Scroll Section
      const hSection = horizontalRef.current
      if (hSection) {
        const panels = gsap.utils.toArray<HTMLElement>(hSection.querySelectorAll(".h-panel"))
        const track = hSection.querySelector(".h-track") as HTMLElement
        
        if (panels.length > 0 && track) {
          const scrollTween = gsap.to(panels, {
            xPercent: -100 * (panels.length - 1),
            ease: "none",
            scrollTrigger: {
              trigger: hSection,
              pin: true,
              scrub: scrubValue === 1.5 ? 1.5 : 1,
              start: "top top",
              end: () => "+=" + track.offsetWidth,
            },
          })

          panels.forEach((panel) => {
            const inner = panel.querySelector(".panel-inner")
            if (inner) {
              gsap.fromTo(
                inner,
                { scale: 0.85, opacity: 0.4 },
                {
                  scale: 1,
                  opacity: 1,
                  ease: "power2.out",
                  scrollTrigger: {
                    trigger: panel,
                    containerAnimation: scrollTween,
                    start: "left 80%",
                    end: "right 20%",
                    scrub: true,
                  },
                }
              )
            }
          })
        }
      }

      // Section 09: Path-Tracing Connection
      const ptSec = pathTraceRef.current
      if (ptSec) {
        const path = ptSec.querySelector(".trace-path") as SVGPathElement
        const panels = ptSec.querySelectorAll(".trace-panel")
        
        if (path && panels.length > 0) {
          const length = path.getTotalLength()
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
          
          const traceTl = gsap.timeline({
            scrollTrigger: {
              trigger: ptSec,
              start: "top 25%",
              end: "bottom 75%",
              scrub: scrubValue,
            }
          })
          
          traceTl.to(path, { strokeDashoffset: 0, ease: "none" })
          
          panels.forEach((panel, idx) => {
            traceTl.fromTo(panel,
              { opacity: 0.15, scale: 0.95, borderColor: "rgba(255,255,255,0.05)" },
              {
                opacity: 1,
                scale: 1,
                borderColor: "var(--accent-emerald)",
                backgroundColor: "rgba(16,185,129,0.06)",
                boxShadow: "0 0 25px rgba(16,185,129,0.12)",
                ease: "power2.out",
                duration: 0.25
              },
              idx * 0.25 + 0.1
            )
          })
        }
      }

      // Section 10: Card Stack Overlap
      const csSection = cardsStackRef.current
      if (csSection) {
        const cards = gsap.utils.toArray<HTMLElement>(csSection.querySelectorAll(".stack-card"))
        if (cards.length > 0) {
          const cardTl = gsap.timeline({
            scrollTrigger: {
              trigger: csSection,
              start: "top top",
              end: "+=180%",
              pin: true,
              scrub: scrubValue,
            }
          })
          
          cards.forEach((card, idx) => {
            if (idx > 0) {
              cardTl.fromTo(card,
                { yPercent: 120, scale: 0.95 },
                { yPercent: 0, scale: 1, ease: "power1.out" }
              )
              
              const prevCard = cards[idx - 1]
              cardTl.to(prevCard,
                { scale: 0.92, opacity: 0.5, yPercent: -5, ease: "power1.inOut" },
                "<"
              )
            }
          })
        }
      }

      // Section 11: 3D Space Warp Tunnel
      const tunnelSec = tunnelSectionRef.current
      if (tunnelSec) {
        const rings = gsap.utils.toArray<HTMLElement>(tunnelSec.querySelectorAll(".tunnel-ring"))
        if (rings.length > 0) {
          const tunnelTl = gsap.timeline({
            scrollTrigger: {
              trigger: tunnelSec,
              start: "top top",
              end: "+=450%",
              pin: true,
              scrub: scrubValue,
            }
          })

          rings.forEach((ring, idx) => {
            const startZ = -1600 + (idx * 350)
            
            tunnelTl.fromTo(ring,
              { z: startZ },
              { z: startZ + 2800, ease: "none" },
              0
            )

            tunnelTl.fromTo(ring,
              { opacity: 0 },
              { opacity: 1, duration: 0.45, ease: "power1.in" },
              0
            )

            tunnelTl.to(ring,
              { opacity: 0, duration: 0.25, ease: "power1.out" },
              0.75
            )
          })
        }
      }

      // Section 12: 3D Flying Cards Flow
      const fCardsSec = flyingCardsRef.current
      if (fCardsSec) {
        const cards = gsap.utils.toArray<HTMLElement>(fCardsSec.querySelectorAll(".flying-card"))
        if (cards.length > 0) {
          const cardsTl = gsap.timeline({
            scrollTrigger: {
              trigger: fCardsSec,
              start: "top top",
              end: "+=500%",
              pin: true,
              scrub: scrubValue,
            }
          })

          cards.forEach((card, idx) => {
            const startZ = -3000 + (idx * 250)
            
            cardsTl.fromTo(card,
              { z: startZ },
              { z: startZ + 3800, ease: "none" },
              0
            )

            cardsTl.fromTo(card,
              { opacity: 0 },
              { opacity: 1, duration: 0.45, ease: "power1.in" },
              0
            )

            cardsTl.to(card,
              { opacity: 0, duration: 0.25, ease: "power1.out" },
              0.80
            )
          })
        }
      }

      // Section 13: 3D Perspective Outro
      const oSection = outroRef.current
      if (oSection) {
        const targetBox = oSection.querySelector(".outro-box")
        if (targetBox) {
          gsap.fromTo(
            targetBox,
            { rotateX: 0, rotateY: 0, scale: 1, z: 0 },
            {
              rotateX: 35,
              scale: 0.72,
              z: -150,
              ease: "none",
              scrollTrigger: {
                trigger: oSection,
                start: "top 25%",
                end: "bottom top",
                scrub: scrubValue,
              },
            }
          )
        }
      }

      // Section 14: Scroll Velocity: 3D Planes Pinning
      const planesSec = planesSectionRef.current
      if (planesSec) {
        ScrollTrigger.create({
          trigger: planesSec,
          start: "top top",
          end: "+=150%",
          pin: true,
          scrub: scrubValue,
          onUpdate: (self) => {
            planesScrollProgress.set(self.progress)
          }
        })
      }

      // Section 15: 3D Scrolling Wave Pinning
      const waveSec = waveSectionRef.current
      if (waveSec) {
        ScrollTrigger.create({
          trigger: waveSec,
          start: "top top",
          end: "+=150%",
          pin: true,
          scrub: scrubValue,
          onUpdate: (self) => {
            waveScrollProgress.set(self.progress)
          }
        })
      }

      // Section 16: 3D Rollercoaster Tunnel Pinning
      const rollercoasterSec = rollercoasterSectionRef.current
      if (rollercoasterSec) {
        ScrollTrigger.create({
          trigger: rollercoasterSec,
          start: "top top",
          end: "+=150%",
          pin: true,
          scrub: scrubValue,
          onUpdate: (self) => {
            rollercoasterScrollProgress.set(self.progress)
          }
        })
      }

      // Section 17: 3D Domino Snake Pinning
      const snakeSec = snakeSectionRef.current
      if (snakeSec) {
        ScrollTrigger.create({
          trigger: snakeSec,
          start: "top top",
          end: "+=150%",
          pin: true,
          scrub: scrubValue,
          onUpdate: (self) => {
            snakeScrollProgress.set(self.progress)
          }
        })
      }

      // Track page scroll progress
      ScrollTrigger.create({
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          setScrollProgress(Math.round(self.progress * 100))
        },
      })
    }, containerRef)

    return () => ctx.revert()
  }, [scrubValue])

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[#050505] text-foreground overflow-x-hidden select-none font-sans"
      style={{
        "--accent-emerald": accentColor === "emerald" ? "#10b981" : accentColor === "rose" ? "#f43f5e" : "#8b5cf6",
        "--accent-rose": accentColor === "rose" ? "#f43f5e" : accentColor === "violet" ? "#8b5cf6" : "#10b981",
        "--accent-violet": accentColor === "violet" ? "#8b5cf6" : accentColor === "emerald" ? "#10b981" : "#f43f5e",
      } as React.CSSProperties}
    >
      
      {/* Global Matrix Grid Overlay */}
      {showGrid && (
        <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.08] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px] transition-all duration-300" />
      )}

      {/* Scroll indicator bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-muted/40">
        <div
          className="h-full bg-[var(--accent-emerald)] transition-all duration-75"
          style={{ width: `${scrollProgress}%`, boxShadow: "0 0 10px rgba(16,185,129,0.7)" }}
        />
      </div>

      {/* Floating navigation */}
      <header className="fixed top-4 left-6 right-6 z-40 flex items-center justify-between pointer-events-none">
        <a
          href="/"
          className="nav-btn pointer-events-auto flex items-center gap-2 rounded-full border border-border/40 bg-card/65 px-4 py-2 text-xs font-semibold text-foreground backdrop-blur-md transition-all hover:scale-105 hover:bg-card active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Library
        </a>
        <div className="nav-btn flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
          <Zap className="h-3.5 w-3.5 text-[var(--accent-emerald)] animate-pulse" />
          Full-Screen Parallax Lab
        </div>
      </header>

      {/* Section 1: Hero Intro */}
      <section
        ref={heroRef}
        className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden px-6 text-center"
      >
        {/* Background gradient orbs */}
        <div className="hero-blob absolute h-72 w-72 rounded-full bg-[var(--accent-rose)]/12 blur-3xl" style={{ left: "15%", top: "20%" }} />
        <div className="hero-blob absolute h-96 w-96 rounded-full bg-[var(--accent-violet)]/10 blur-3xl" style={{ right: "10%", bottom: "15%" }} />

        <div className="relative z-10 max-w-4xl">
          <h1 className="text-5xl font-black tracking-tight sm:text-7xl lg:text-8xl leading-none">
            {"MOTION".split("").map((c, i) => (
              <span key={i} className="hero-char inline-block text-gradient">
                {c}
              </span>
            ))}
            <br />
            {"LAB".split("").map((c, i) => (
              <span key={i} className="hero-char inline-block text-foreground">
                {c}
              </span>
            ))}
          </h1>
          <p className="hero-subtitle mt-6 text-sm font-semibold tracking-wide text-muted-foreground uppercase sm:text-base">
            Section 01 • Advanced ScrollTrigger & Parallax Showcase
          </p>
        </div>

        <div className="hero-arrow absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted-foreground animate-bounce">
          Scroll Down
          <ChevronDown className="h-4 w-4" />
        </div>
      </section>

      {/* Section 2: Layered Parallax Scroll */}
      <section
        ref={parallaxRef}
        className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-card/10 px-6 py-24 border-y border-border/40"
      >
        {/* Parallax Background Blob */}
        <div className="p-bg absolute left-1/4 top-1/3 h-80 w-80 rounded-full bg-[var(--accent-amber)]/8 blur-3xl pointer-events-none" />
        {/* Parallax Midground Ring */}
        <div
          className="p-mid absolute right-1/4 bottom-1/4 h-[300px] w-[300px] rounded-full border border-dashed border-[var(--accent-emerald)]/20 pointer-events-none"
          style={{ transform: "rotate(45deg)" }}
        />

        <div className="p-content relative z-10 max-w-xl text-center rounded-3xl border border-border/60 bg-card/65 p-8 backdrop-blur-md shadow-2xl">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-amber)]">
            Section 02
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Depth & Parallax
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            This card floats in front of the background. As you scroll, the green ambient rings and orange glow blobs move at completely distinct velocity ratios, creating simulated physical distance and depth.
          </p>
        </div>
      </section>


      {/* Section 03: Asymmetrical Columns */}
      <section
        ref={columnsRef}
        className="relative min-h-[140vh] w-full bg-[#030303] py-24 px-6 overflow-hidden flex flex-col items-center justify-center border-b border-border/40"
      >
        <div className="text-center mb-16 z-10">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-rose)]">
            Section 03
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-5xl">
            Asymmetrical Columns
          </h2>
          <p className="mt-2 text-[10px] text-muted-foreground uppercase tracking-widest">
            Opposing scroll rates and velocity-linked skewing
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full relative z-10">
          {/* Left Column */}
          <div className="col-left flex flex-col gap-8">
            <div className="col-card glass rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col justify-between h-[280px]" style={{ willChange: "transform" }}>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[var(--accent-emerald)] uppercase font-bold">Feature A</span>
                <h3 className="text-xl font-bold mt-2 text-white">Velocity Skew</h3>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                  As you scroll faster, these cards dynamically tilt on their Y-axis matching the page scroll velocity.
                </p>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/60">03.1 / FLOW</span>
            </div>

            <div className="col-card glass rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col justify-between h-[280px]" style={{ willChange: "transform" }}>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[var(--accent-rose)] uppercase font-bold">Feature B</span>
                <h3 className="text-xl font-bold mt-2 text-white">Opposite Directions</h3>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                  The left column moves upwards, while the right column translates downwards relative to standard scroll.
                </p>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/60">03.2 / FLOW</span>
            </div>

            <div className="col-card glass rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col justify-between h-[280px]" style={{ willChange: "transform" }}>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[var(--accent-violet)] uppercase font-bold">Feature C</span>
                <h3 className="text-xl font-bold mt-2 text-white">Infinite Stagger</h3>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                  Using responsive grid structures, layouts remain perfectly intact across mobile and desktop viewports.
                </p>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/60">03.3 / FLOW</span>
            </div>
          </div>

          {/* Right Column */}
          <div className="col-right flex flex-col gap-8 md:translate-y-24">
            <div className="col-card glass rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col justify-between h-[280px]" style={{ willChange: "transform" }}>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[var(--accent-amber)] uppercase font-bold">Feature D</span>
                <h3 className="text-xl font-bold mt-2 text-white">Dynamic Inertia</h3>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                  GreenSock's quickTo API updates transformations dynamically, bypassing expensive layout reflows.
                </p>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/60">03.4 / FLOW</span>
            </div>

            <div className="col-card glass rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col justify-between h-[280px]" style={{ willChange: "transform" }}>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[var(--accent-emerald)] uppercase font-bold">Feature E</span>
                <h3 className="text-xl font-bold mt-2 text-white">Damped Return</h3>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                  Upon stopping, cards ease back to their neutral skew values with customizable easing curves.
                </p>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/60">03.5 / FLOW</span>
            </div>

            <div className="col-card glass rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col justify-between h-[280px]" style={{ willChange: "transform" }}>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-[var(--accent-rose)] uppercase font-bold">Feature F</span>
                <h3 className="text-xl font-bold mt-2 text-white">Unified Control</h3>
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                  Settings changes such as accent theme selection apply to all these card sub-elements instantly.
                </p>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/60">03.6 / FLOW</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 04: Scroll Text-Mask Wipe */}
      <section
        ref={textWipeRef}
        className="relative h-screen w-full bg-[#050505] flex items-center justify-center overflow-hidden border-b border-border/40"
      >
        {/* Dark underlying base text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none select-none">
          <div className="text-zinc-900 font-black text-4xl sm:text-6xl lg:text-7xl leading-[1.15] uppercase tracking-tight">
            <div>CRAFTING MOTION</div>
            <div>DEFINING SPACE</div>
            <div>CREATING EMOTION</div>
          </div>
        </div>

        {/* Colored revealed text on top */}
        <div
          className="wipe-reveal absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none select-none"
          style={{ clipPath: "inset(0 100% 0 0)", willChange: "clip-path" }}
        >
          <div className="font-black text-4xl sm:text-6xl lg:text-7xl leading-[1.15] uppercase tracking-tight">
            <div className="text-gradient">CRAFTING MOTION</div>
            <div className="text-white">DEFINING SPACE</div>
            <div className="text-gradient">CREATING EMOTION</div>
          </div>
        </div>

        {/* Subtitle floating bottom */}
        <div className="absolute bottom-16 text-center z-10">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-violet)]">
            Section 04
          </span>
          <h3 className="text-xs text-muted-foreground uppercase tracking-widest mt-1">
            Wiping curtain reveals vibrant foreground gradients
          </h3>
        </div>
      </section>

      {/* Section 05: Layered 3D Depth Stack */}
      <section
        ref={layeredCardRef}
        className="relative h-screen w-full bg-black overflow-hidden flex flex-col items-center justify-center border-b border-border/40"
        style={{ perspective: "1200px" }}
      >
        <div className="absolute top-16 text-center z-20">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-amber)]">
            Section 05
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Layered 3D Stack
          </h2>
          <p className="mt-1 text-[10px] text-muted-foreground uppercase tracking-widest">
            Move mouse to rotate, scroll to offset vertical depth
          </p>
        </div>

        {/* 3D Transform Container */}
        <div
          className="relative w-[340px] h-[340px] md:w-[460px] md:h-[460px] flex items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Layer 1: Back (Ambient design) */}
          <div
            className="depth-layer layer-back absolute inset-0 rounded-full border border-dashed border-[var(--accent-rose)]/25 flex items-center justify-center pointer-events-none"
            data-depth-factor="0.5"
            style={{ transformStyle: "preserve-3d", willChange: "transform" }}
          >
            <div className="w-[80%] h-[80%] rounded-full border border-dashed border-[var(--accent-violet)]/15 animate-[spin_40s_linear_infinite]" />
          </div>

          {/* Layer 2: Mid (Wireframe box) */}
          <div
            className="depth-layer layer-mid absolute w-[300px] h-[300px] md:w-[400px] md:h-[400px] rounded-3xl border border-white/10 bg-zinc-950/20 backdrop-blur-[1px] pointer-events-none flex items-center justify-center"
            data-depth-factor="1.0"
            style={{ transformStyle: "preserve-3d", willChange: "transform" }}
          >
            <div className="absolute inset-4 rounded-2xl border border-dashed border-white/5" />
          </div>

          {/* Layer 3: Front (Card content) */}
          <div
            className="depth-layer layer-front absolute w-[260px] md:w-[340px] glass rounded-2xl p-6 border border-white/15 shadow-2xl flex flex-col justify-between h-[240px] md:h-[280px]"
            data-depth-factor="1.6"
            style={{ transformStyle: "preserve-3d", willChange: "transform" }}
          >
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-rose)] font-bold uppercase">Front Layer</span>
              <h3 className="mt-2 text-lg md:text-xl font-bold text-white leading-tight">Interactive Tilt</h3>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground font-medium">
                Scroll depth shifts this card faster than the back frames, while your cursor coordinates tilt each card layer in 3D perspective space.
              </p>
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono text-muted-foreground/60 border-t border-white/5 pt-3">
              <span>HOVER DEPTH</span>
              <span className="text-[var(--accent-emerald)] font-bold">ACTIVE</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 06: Cinematic Mask Zoom */}
      <section
        ref={zoomSectionRef}
        className="relative h-screen w-full flex items-center justify-center bg-[#070707] overflow-hidden"
      >
        <div className="zoom-container relative overflow-hidden bg-gradient-to-tr from-[var(--accent-violet)]/20 via-black to-[var(--accent-rose)]/25 border border-border/40 flex items-center justify-center">
          <div className="absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-[var(--accent-rose)]/10 blur-3xl" />
          <div className="absolute top-1/3 left-1/3 h-80 w-80 rounded-full bg-[var(--accent-violet)]/10 blur-3xl" />
          
          <div className="zoom-text max-w-xl text-center px-6 relative z-10">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-amber)]">
              Section 06
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl leading-tight">
              Cinematic Framing
            </h2>
            <p className="mt-4 text-xs sm:text-sm leading-relaxed text-muted-foreground">
              Scroll down to expand the window. As the frame expands to fill the entire viewport, peripheral details disappear, focusing the viewer entirely on the content.
            </p>
          </div>
        </div>
      </section>

      {/* Section 07: Horizontal Slide Reveal */}
      <section
        ref={slideRevealRef}
        className="relative h-screen w-full bg-[#0a0a0a] overflow-hidden border-b border-border/40"
      >
        {/* Underlying Revealed Content */}
        <div className="reveal-content absolute inset-0 flex items-center justify-center z-10">
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(ellipse_at_center,var(--accent-violet)_0%,transparent_70%)] pointer-events-none" />
          <div className="text-center px-6 max-w-xl glass rounded-3xl p-10 border border-white/10 shadow-2xl">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-emerald)]">
              Revealed Content
            </span>
            <h3 className="text-3xl font-black text-foreground mt-3 sm:text-4xl">
              Hidden Dimension
            </h3>
            <p className="text-sm text-muted-foreground mt-4 leading-relaxed font-medium">
              Curtain slider reveal operates by splitting a single section in half on scroll. As the left and right panels translate outwards, the background element scales up from 88% scale and reveals itself.
            </p>
          </div>
        </div>

        {/* Left Curtain */}
        <div
          className="curtain-left absolute top-0 left-0 w-1/2 h-full bg-[#0d0d0d] border-r border-white/5 flex items-center justify-end pr-6 sm:pr-12 z-20"
          style={{ willChange: "transform" }}
        >
          <div className="font-black text-4xl sm:text-6xl lg:text-7xl text-right text-gradient select-none">
            SPLIT
          </div>
        </div>

        {/* Right Curtain */}
        <div
          className="curtain-right absolute top-0 right-0 w-1/2 h-full bg-[#0d0d0d] border-l border-white/5 flex items-center justify-start pl-6 sm:pl-12 z-20"
          style={{ willChange: "transform" }}
        >
          <div className="font-black text-4xl sm:text-6xl lg:text-7xl text-left text-white select-none">
            VISION
          </div>
        </div>

        {/* Header indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 z-30">
          Section 07 • Scroll to split panels
        </div>
      </section>

      {/* Section 08: Pinned Horizontal Scroll Section */}
      <section ref={horizontalRef} className="relative h-screen w-full overflow-hidden bg-[#0a0a0a]">
        <div className="h-track flex h-full" style={{ width: "300vw" }}>
          {/* Panel 1 */}
          <div className="h-panel flex h-full w-screen shrink-0 items-center justify-center px-6">
            <div className="panel-inner max-w-md text-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-rose)]">
                Section 08 • Slide 01
              </span>
              <h3 className="mt-3 text-3xl font-black text-foreground sm:text-5xl">
                Horizontal Pin
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground font-medium">
                Vertical scroll is hijacked here to drive horizontal track translation. As you continue scrolling downward, the page stays pinned while panels slide sideways.
              </p>
            </div>
          </div>

          {/* Panel 2 */}
          <div className="h-panel flex h-full w-screen shrink-0 items-center justify-center px-6 bg-card/5">
            <div className="panel-inner max-w-md text-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-violet)]">
                Section 08 • Slide 02
              </span>
              <h3 className="mt-3 text-3xl font-black text-foreground sm:text-5xl">
                Zoom & Fade
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground font-medium">
                Individual slide containers react to their placement inside the horizontal viewport, scaling and fading up as they slide into focus and shrinking as they exit.
              </p>
            </div>
          </div>

          {/* Panel 3 */}
          <div className="h-panel flex h-full w-screen shrink-0 items-center justify-center px-6">
            <div className="panel-inner max-w-md text-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-emerald)]">
                Section 08 • Slide 03
              </span>
              <h3 className="mt-3 text-3xl font-black text-foreground sm:text-5xl">
                Next-Gen Story
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground font-medium">
                This layout pinning sequence is the foundation of high-end commercial landing pages. Use this to construct engaging, story-driven timelines for products.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 09: Path-Tracing Connection */}
      <section
        ref={pathTraceRef}
        className="relative min-h-[170vh] w-full bg-black py-24 px-6 overflow-hidden border-b border-border/40"
      >
        <div className="text-center mb-24 relative z-20">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-emerald)]">
            Section 09
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-5xl">
            Path Connection
          </h2>
          <p className="mt-2 text-[10px] text-muted-foreground uppercase tracking-widest">
            Tracing vector path triggers lighting sequences
          </p>
        </div>

        {/* Vertical SVG trace path */}
        <div className="absolute inset-0 pointer-events-none z-10 w-full h-full max-w-4xl mx-auto">
          <svg className="w-full h-full" viewBox="0 0 100 1000" preserveAspectRatio="none">
            {/* Background path line */}
            <path
              d="M 50 0 L 50 150 C 50 200, 20 200, 20 250 L 20 350 C 20 400, 80 400, 80 450 L 80 550 C 80 600, 50 600, 50 650 L 50 780 C 50 820, 20 820, 20 850 L 20 900 C 20 930, 50 930, 50 960 L 50 1000"
              fill="none"
              stroke="rgba(255, 255, 255, 0.04)"
              strokeWidth="2"
            />
            {/* Animated drawing path */}
            <path
              className="trace-path"
              d="M 50 0 L 50 150 C 50 200, 20 200, 20 250 L 20 350 C 20 400, 80 400, 80 450 L 80 550 C 80 600, 50 600, 50 650 L 50 780 C 50 820, 20 820, 20 850 L 20 900 C 20 930, 50 930, 50 960 L 50 1000"
              fill="none"
              stroke="var(--accent-emerald)"
              strokeWidth="2"
              strokeLinecap="round"
              style={{ willChange: "stroke-dashoffset" }}
            />
          </svg>
        </div>

        {/* Panels layout */}
        <div className="relative z-20 max-w-4xl mx-auto flex flex-col gap-[18vh] w-full">
          {/* Panel 1 - left side (corresponds to path y=300) */}
          <div className="flex justify-start">
            <div className="trace-panel w-full sm:w-[320px] rounded-3xl p-6 sm:p-8 border border-white/5 bg-zinc-950/80 backdrop-blur-md shadow-lg opacity-[0.2] transition-all duration-300" style={{ willChange: "transform, opacity, border-color, box-shadow" }}>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-rose)] font-bold uppercase">Node 01</span>
              <h3 className="text-lg font-bold text-white mt-1">SVG Tracing</h3>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                As the illuminated stroke draws downwards past this node, ScrollTrigger activates its style props, triggering lighting animations.
              </p>
            </div>
          </div>

          {/* Panel 2 - right side (corresponds to path y=500) */}
          <div className="flex justify-end">
            <div className="trace-panel w-full sm:w-[320px] rounded-3xl p-6 sm:p-8 border border-white/5 bg-zinc-950/80 backdrop-blur-md shadow-lg opacity-[0.2] transition-all duration-300" style={{ willChange: "transform, opacity, border-color, box-shadow" }}>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-amber)] font-bold uppercase">Node 02</span>
              <h3 className="text-lg font-bold text-white mt-1">Staggered Focus</h3>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                Each target card transitions dynamically from a grayscale/dimmed configuration to a fully colorized glow overlay state.
              </p>
            </div>
          </div>

          {/* Panel 3 - left side (corresponds to path y=880) */}
          <div className="flex justify-start">
            <div className="trace-panel w-full sm:w-[320px] rounded-3xl p-6 sm:p-8 border border-white/5 bg-zinc-950/80 backdrop-blur-md shadow-lg opacity-[0.2] transition-all duration-300" style={{ willChange: "transform, opacity, border-color, box-shadow" }}>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-violet)] font-bold uppercase">Node 03</span>
              <h3 className="text-lg font-bold text-white mt-1">Unified Integration</h3>
              <p className="text-xs text-muted-foreground mt-3 leading-relaxed font-medium">
                This structure allows complex vertical storytelling templates that guide users along custom vector paths.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Overlapping Pinned Card Stack */}
      <section
        ref={cardsStackRef}
        className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-6"
      >
        <div className="absolute top-16 text-center z-20">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-violet)]">
            Section 10
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Pinned Card Stack
          </h2>
        </div>

        <div className="relative mt-20 h-[350px] w-full max-w-md sm:h-[400px]">
          {/* Card 1 */}
          <div className="stack-card absolute inset-0 rounded-3xl border border-border/40 bg-card/65 p-8 backdrop-blur-md shadow-2xl flex flex-col justify-between" style={{ willChange: "transform, opacity" }}>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">Card 01 / 03</span>
              <h3 className="mt-3 text-2xl font-black text-[var(--accent-rose)]">Scroll-Linked Layering</h3>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground font-medium">
                As you scroll, new cards slide up from the bottom and stack over the old cards. The active card is full scale while background layers shrink and fade.
              </p>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground">SCROLL TO OVERLAP →</div>
          </div>

          {/* Card 2 */}
          <div className="stack-card absolute inset-0 rounded-3xl border border-border/40 bg-[#0e0e12]/80 p-8 backdrop-blur-md shadow-2xl flex flex-col justify-between" style={{ zIndex: 10, willChange: "transform, opacity" }}>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">Card 02 / 03</span>
              <h3 className="mt-3 text-2xl font-black text-[var(--accent-amber)]">Staggered Focus</h3>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground font-medium">
                Notice how the first card scales down to 92% and fades slightly, maintaining depth without fully disappearing from sight.
              </p>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground">KEEP SCROLLING →</div>
          </div>

          {/* Card 3 */}
          <div className="stack-card absolute inset-0 rounded-3xl border border-border/40 bg-[#080d0a]/85 p-8 backdrop-blur-md shadow-2xl flex flex-col justify-between" style={{ zIndex: 20, willChange: "transform, opacity" }}>
            <div>
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">Card 03 / 03</span>
              <h3 className="mt-3 text-2xl font-black text-[var(--accent-emerald)]">Infinite Possibilities</h3>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground font-medium">
                Use card stacking for pricing tiers, product feature details, or portfolio items to guide users through structured content step-by-step.
              </p>
            </div>
            <div className="text-[10px] font-mono text-muted-foreground">FINISHED STACK</div>
          </div>
        </div>
      </section>

      {/* Section 11: 3D Space Warp Tunnel */}
      <section
        ref={tunnelSectionRef}
        className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#050505] px-6"
        style={{ perspective: "1000px" }}
      >
        <div className="absolute top-16 text-center z-30">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-emerald)]">
            Section 11
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Space Warp Tunnel
          </h2>
          <p className="mt-2 text-[10px] text-muted-foreground uppercase tracking-widest">
            Scroll to navigate deep into the grid
          </p>
        </div>

        <div className="tunnel-track relative w-[280px] h-[280px] sm:w-[350px] sm:h-[350px] flex items-center justify-center" style={{ transformStyle: "preserve-3d" }}>
          {/* Tunnel Ring 1 */}
          <div className="tunnel-ring absolute inset-0 rounded-full border-2 border-dashed border-[var(--accent-rose)]/40 bg-card/5 flex flex-col items-center justify-center backdrop-blur-[1px]" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <h3 className="text-xl sm:text-2xl font-black tracking-wider text-[var(--accent-rose)] uppercase">Step In</h3>
            <span className="text-[9px] font-mono text-muted-foreground uppercase mt-2">Initializing Vector</span>
          </div>

          {/* Tunnel Ring 2 */}
          <div className="tunnel-ring absolute inset-0 rounded-full border-2 border-dashed border-[var(--accent-amber)]/40 bg-card/5 flex flex-col items-center justify-center backdrop-blur-[1px]" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <h3 className="text-xl sm:text-2xl font-black tracking-wider text-[var(--accent-amber)] uppercase">Accelerate</h3>
            <span className="text-[9px] font-mono text-muted-foreground uppercase mt-2">Increasing Velocity</span>
          </div>

          {/* Tunnel Ring 3 */}
          <div className="tunnel-ring absolute inset-0 rounded-full border-2 border-dashed border-[var(--accent-violet)]/40 bg-card/5 flex flex-col items-center justify-center backdrop-blur-[1px]" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <h3 className="text-xl sm:text-2xl font-black tracking-wider text-[var(--accent-violet)] uppercase">Beyond</h3>
            <span className="text-[9px] font-mono text-muted-foreground uppercase mt-2">Bending Space</span>
          </div>

          {/* Tunnel Ring 4 */}
          <div className="tunnel-ring absolute inset-0 rounded-full border-2 border-dashed border-[var(--accent-emerald)]/40 bg-card/5 flex flex-col items-center justify-center backdrop-blur-[1px]" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <h3 className="text-xl sm:text-2xl font-black tracking-wider text-[var(--accent-emerald)] uppercase">Warp Speed</h3>
            <span className="text-[9px] font-mono text-muted-foreground uppercase mt-2">Approaching Horizon</span>
          </div>

          {/* Tunnel Ring 5 */}
          <div className="tunnel-ring absolute inset-0 rounded-full border-2 border-dashed border-white/30 bg-card/5 flex flex-col items-center justify-center backdrop-blur-[1px]" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <h3 className="text-xl sm:text-2xl font-black tracking-wider text-white uppercase">Destination</h3>
            <span className="text-[9px] font-mono text-muted-foreground uppercase mt-2">System Reached</span>
          </div>
        </div>
      </section>

      {/* Section 12: 3D Flying Cards Flow */}
      <section
        ref={flyingCardsRef}
        className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black px-6"
        style={{ perspective: "1000px" }}
      >
        <div className="absolute top-16 text-center z-30">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-amber)]">
            Section 12
          </span>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Fly-By Card Gallery
          </h2>
          <p className="mt-2 text-[10px] text-muted-foreground uppercase tracking-widest">
            Scroll to fly past offset three-dimensional items
          </p>
        </div>

        <div className="relative w-full h-full max-w-5xl flex items-center justify-center animate-fade-in" style={{ transformStyle: "preserve-3d" }}>
          {/* Card 1 */}
          <div className="flying-card absolute left-6 top-24 sm:left-[24%] sm:top-[20%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-rose)] font-bold uppercase">01 • Core</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">GSAP Tweens</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                The atomic unit of GreenSock. Animate any numeric style or CSS custom property.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="flying-card absolute right-6 top-28 sm:right-[26%] sm:top-[16%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-amber)] font-bold uppercase">02 • Timeline</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">Master Timelines</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Sequence multiple animations together, coordinate staggered entries, and control scrubbing.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="flying-card absolute left-8 bottom-28 sm:left-[28%] sm:bottom-[18%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-emerald)] font-bold uppercase">03 • Trigger</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">ScrollTrigger</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Pin pages, track viewport offsets, and scrub animations using hardware acceleration.
              </p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="flying-card absolute right-8 bottom-24 sm:right-[24%] sm:bottom-[22%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-violet)] font-bold uppercase">04 • Proximity</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">Reactive Hover</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Bind hover coordinates to coordinate offsets, generating realistic responsive movements.
              </p>
            </div>
          </div>

          {/* Card 5 */}
          <div className="flying-card absolute left-4 top-16 sm:left-[35%] sm:top-[12%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-rose)] font-bold uppercase">05 • Stacking</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">Card Stacks</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Overlapping panel structures pinned in space for step-by-step product walkthroughs.
              </p>
            </div>
          </div>

          {/* Card 6 */}
          <div className="flying-card absolute left-12 bottom-16 sm:right-[35%] sm:bottom-[12%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-emerald)] font-bold uppercase">06 • Particles</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">Click Bursts</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Spawns canvas or SVG particle fragments on click using basic velocity calculations.
              </p>
            </div>
          </div>

          {/* Card 7 */}
          <div className="flying-card absolute left-2 top-[42%] sm:left-[18%] sm:top-[40%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-amber)] font-bold uppercase">07 • Morphing</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">SVG Path Morph</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Modify raw vector paths inline to create organic shape fluid animations.
              </p>
            </div>
          </div>

          {/* Card 8 */}
          <div className="flying-card absolute right-2 top-[42%] sm:right-[18%] sm:top-[40%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-violet)] font-bold uppercase">08 • Speed</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">Speed Marquees</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Horizontal tracks that speed up or slow down matching user scroll velocity.
              </p>
            </div>
          </div>

          {/* Card 9 */}
          <div className="flying-card absolute left-4 bottom-[34%] sm:left-[22%] sm:bottom-[32%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-rose)] font-bold uppercase">09 • Text</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">SplitText Reveal</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Stagger character and word entrance values cleanly on viewport entry.
              </p>
            </div>
          </div>

          {/* Card 10 */}
          <div className="flying-card absolute right-4 bottom-[34%] sm:right-[22%] sm:bottom-[32%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-amber)] font-bold uppercase">10 • Drawing</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">SVG Draw Line</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Trace complex vector paths interactively as you scroll down the page.
              </p>
            </div>
          </div>

          {/* Card 11 */}
          <div className="flying-card absolute left-[20%] top-[20%] sm:left-[35%] sm:top-[22%] w-[160px] sm:w-[190px] rounded-2xl border border-zinc-800/80 bg-zinc-900/95 p-5 shadow-2xl flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-violet)] font-bold uppercase">11 • Smoothing</span>
              <h3 className="mt-1.5 text-xs sm:text-sm font-black text-white">ScrollSmoother</h3>
              <p className="mt-2 text-[10px] sm:text-xs leading-relaxed text-zinc-300 font-medium">
                Luxurious page scroll damping that takes animations to the next level.
              </p>
            </div>
          </div>

          {/* Card 12 */}
          <div className="flying-card absolute left-[15%] top-[34%] sm:left-[34%] sm:top-[30%] w-[220px] sm:w-[260px] rounded-3xl border-2 border-[var(--accent-emerald)] bg-zinc-950/95 p-7 shadow-[0_0_30px_rgba(16,185,129,0.3)] flex flex-col justify-between" style={{ transformStyle: "preserve-3d", willChange: "transform, opacity", zIndex: 10 }}>
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[var(--accent-emerald)] font-bold uppercase">12 • Complete</span>
              <h3 className="mt-2 text-base font-black text-foreground">Fly-By Recap</h3>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-200 font-semibold text-gradient">
                Staggered coordinates coupled with 3D Z-axis translation sweeps elements past the camera viewer for immersive space navigation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 13: Outro 3D Tilt Section */}
      <section
        ref={outroRef}
        className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 py-24 bg-card/10 border-t border-border/40"
        style={{ perspective: 1000 }}
      >
        <div
          className="outro-box max-w-lg text-center rounded-3xl border border-border/60 bg-card/65 p-10 backdrop-blur-md shadow-2xl flex flex-col items-center justify-center"
          style={{ transformStyle: "preserve-3d", willChange: "transform" }}
        >
          <div className="text-4xl filter drop-shadow-md">🎬</div>
          <span className="mt-4 text-[10px] font-bold uppercase tracking-widest text-[var(--accent-rose)]">
            Section 13
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Outro 3D Shrink
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground font-medium">
            As this section scrolls past the viewport threshold, the entire card shrinks down and folds backward in 3D perspective space, creating a sleek outro transition into the footer.
          </p>
        </div>
      </section>

      {/* Section 14: Scroll Velocity: 3D Planes Carousel */}
      <div ref={planesSectionRef} className="relative w-full overflow-visible">
        <ThreeDPlanes customScrollProgress={planesScrollProgress} />
      </div>

      {/* Section 15: 3D Scrolling Wave */}
      <div ref={waveSectionRef} className="relative w-full overflow-visible">
        <ThreeDWave customScrollProgress={waveScrollProgress} />
      </div>

      {/* Section 16: 3D Depth Rollercoaster Tunnel */}
      <div ref={rollercoasterSectionRef} className="relative w-full overflow-visible">
        <ThreeDRollercoaster customScrollProgress={rollercoasterScrollProgress} />
      </div>

      {/* Section 17: 3D Domino Snake */}
      <div ref={snakeSectionRef} className="relative w-full overflow-visible">
        <ThreeDSnake customScrollProgress={snakeScrollProgress} />
      </div>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-black/60 py-16 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-7xl px-6 flex flex-col items-center gap-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background">
            <Zap className="h-5 w-5" />
          </span>
          <div>
            Built with Next.js &amp; GSAP ScrollTrigger • 100% Hardware-Accelerated
          </div>
          <div className="mt-2 text-[10px] text-muted-foreground/60 uppercase tracking-widest">
            © {new Date().getFullYear()} GSAP Motion Lab
          </div>
        </div>
      </footer>

      {/* Interactive Lab Controls */}
      <div className="fixed bottom-6 right-6 z-40 pointer-events-auto flex flex-col gap-3 rounded-2xl border border-border/40 bg-zinc-950/85 p-4 backdrop-blur-md shadow-2xl min-w-[190px] max-w-[260px] animate-fade-in text-left">
        <div className="flex items-center gap-1.5 font-mono text-[9px] tracking-widest text-zinc-400 uppercase">
          <Zap className="h-3 w-3 text-[var(--accent-emerald)] animate-pulse" />
          Lab Controls
        </div>
        
        {/* Accent Color Selection */}
        <div className="mt-1">
          <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Accent Theme</label>
          <div className="flex gap-2 mt-1.5">
            {["emerald", "rose", "violet"].map((color) => (
              <button
                key={color}
                onClick={() => setAccentColor(color as any)}
                className={`h-5 px-2 rounded font-mono text-[9px] uppercase font-bold transition-all border ${
                  accentColor === color
                    ? "bg-zinc-100 text-black border-white cursor-default"
                    : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white cursor-pointer"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>

        {/* Scroll Mode Selection */}
        <div className="mt-1">
          <label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">Scroll Damping</label>
          <div className="flex gap-2 mt-1.5">
            {[
              { label: "Cinematic", value: 1.5 },
              { label: "Direct", value: 0.1 }
            ].map((mode) => (
              <button
                key={mode.label}
                onClick={() => setScrubValue(mode.value)}
                className={`h-5 px-2 rounded font-mono text-[9px] uppercase font-bold transition-all border ${
                  scrubValue === mode.value
                    ? "bg-zinc-100 text-black border-white cursor-default"
                    : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white cursor-pointer"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Overlay Toggle */}
        <div className="mt-1 flex items-center justify-between">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Matrix Grid</span>
          <button
            onClick={() => setShowGrid((g) => !g)}
            className={`h-5 px-2.5 rounded font-mono text-[9px] uppercase font-bold transition-all border ${
              showGrid
                ? "bg-zinc-100 text-black border-white cursor-pointer"
                : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white cursor-pointer"
            }`}
          >
            {showGrid ? "ON" : "OFF"}
          </button>
        </div>
      </div>
    </div>
  )
}
