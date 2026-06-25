'use client'

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { useDemo, type DemoProps } from "./shared"

export function SvgPathDrawDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const path = root.querySelector(".path") as SVGPathElement
    const len = path.getTotalLength()
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 2,
      ease: "power2.inOut",
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <svg viewBox="0 0 300 160" className="h-full w-full max-w-[320px]">
        <path
          className="path"
          d="M20,140 C60,40 110,40 150,90 S240,140 280,30"
          fill="none"
          stroke="var(--accent-emerald)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle className="path-dot" cx="280" cy="30" r="6" fill="var(--accent-amber)" />
      </svg>
    </div>
  )
}

export function SvgOrbitDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.to(root.querySelectorAll(".planet"), {
      rotation: 360,
      duration: 6,
      ease: "none",
      repeat: -1,
      transformOrigin: "0px 70px",
      stagger: 0,
    })
    gsap.to(root.querySelector(".core"), {
      scale: 1.18,
      duration: 1.4,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      transformOrigin: "50% 50%",
    })
  })

  const planets = [
    { color: "var(--accent-emerald)", r: 7 },
    { color: "var(--accent-amber)", r: 5 },
    { color: "var(--accent-rose)", r: 6 },
  ]
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="relative h-40 w-40">
        <div
          className="absolute left-1/2 top-1/2 rounded-full border border-border"
          style={{ width: 140, height: 140, transform: "translate(-50%,-50%)" }}
        />
        <div
          className="core absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle at 35% 35%, var(--accent-amber), var(--accent-rose))", boxShadow: "0 0 30px rgba(244,63,94,0.5)" }}
        />
        {planets.map((p, i) => (
          <div
            key={i}
            className="planet absolute left-1/2 top-1/2"
            style={{ transform: `rotate(${i * 120}deg) translateY(-70px)` }}
          >
            <div
              className="rounded-full"
              style={{
                width: p.r * 2,
                height: p.r * 2,
                backgroundColor: p.color,
                transform: "translate(-50%, -50%)",
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export function SvgBlobMorphDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.to(root.querySelector(".blob"), {
      borderRadius: "60% 40% 30% 70% / 60% 30% 70% 40%",
      scale: 1.12,
      rotation: 90,
      duration: 4,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <div
        className="blob h-32 w-32"
        style={{
          background: "linear-gradient(135deg, var(--accent-violet), var(--accent-emerald))",
          borderRadius: "40% 60% 70% 30% / 50% 60% 40% 50%",
          boxShadow: "0 20px 50px -15px rgba(124,58,237,0.5)",
        }}
      />
    </div>
  )
}

export function SvgTextPathDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const textPath = root.querySelector(".text-path-element") as SVGTextPathElement
    gsap.fromTo(
      textPath,
      { attr: { startOffset: "0%" } },
      {
        attr: { startOffset: "100%" },
        duration: 8,
        ease: "none",
        repeat: -1,
      }
    )
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid px-6">
      <svg viewBox="0 0 300 160" className="h-full w-full max-w-[280px]">
        <path
          id="textCurve"
          d="M10,80 C60,20 100,140 150,80 S240,20 290,80"
          fill="none"
          stroke="var(--accent-emerald)"
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.3"
        />
        <text className="fill-foreground font-mono text-[10px] font-bold uppercase tracking-[0.1em]">
          <textPath href="#textCurve" className="text-path-element" startOffset="0%">
            GreenSock Animation Platform Library Flow •
          </textPath>
        </text>
      </svg>
    </div>
  )
}

export function SvgMorphButtonDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    // Initial entrance bounce
    gsap.from(root.querySelector(".morph-btn"), {
      scale: 0.8,
      opacity: 0,
      duration: 0.6,
      ease: "back.out(1.5)",
    })
  })

  const btnRef = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    const btn = btnRef.current
    if (!btn) return
    const path = btn.querySelector(".morph-path") as SVGPathElement
    const blobShape = btn.querySelector("#default-blob-shape") as SVGPathElement
    const capsuleShape = btn.querySelector("#hover-capsule-shape") as SVGPathElement

    const onEnter = () => {
      gsap.to(path, {
        morphSVG: capsuleShape.getAttribute("d")!,
        duration: 0.7,
        ease: "elastic.out(1, 0.65)",
      })
    }

    const onLeave = () => {
      gsap.to(path, {
        morphSVG: blobShape.getAttribute("d")!,
        duration: 0.7,
        ease: "elastic.out(1, 0.65)",
      })
    }

    btn.addEventListener("mouseenter", onEnter)
    btn.addEventListener("mouseleave", onLeave)
    return () => {
      btn.removeEventListener("mouseenter", onEnter)
      btn.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid px-6">
      <button
        ref={btnRef}
        className="morph-btn relative group h-14 w-40 flex items-center justify-center font-bold text-white cursor-pointer"
        style={{ background: "none", border: "none" }}
      >
        {/* Hidden template paths */}
        <svg style={{ display: "none" }}>
          <path id="default-blob-shape" d="M12,4 C38,1 122,8 148,4 C158,18 162,38 148,52 C122,48 38,55 12,52 C-2,38 2,18 12,4 Z" />
          <path id="hover-capsule-shape" d="M26,4 L134,4 C146,4 156,14 156,26 L156,28 C156,40 146,50 134,50 L26,50 C14,50 4,40 4,28 L4,26 C4,14 14,4 26,4 Z" />
        </svg>

        {/* Backdrop SVG */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 160 54" preserveAspectRatio="none">
          <path
            className="morph-path fill-[var(--accent-violet)] stroke-[var(--accent-rose)]/30 stroke-2"
            d="M12,4 C38,1 122,8 148,4 C158,18 162,38 148,52 C122,48 38,55 12,52 C-2,38 2,18 12,4 Z"
            style={{ filter: "drop-shadow(0 4px 12px rgba(139,92,246,0.35))" }}
          />
        </svg>

        <span className="relative z-10 text-sm tracking-wide text-[oklch(0.16_0.012_260)] uppercase transition-transform duration-200 group-hover:scale-105">
          Morph Button
        </span>
      </button>
    </div>
  )
}

export function SvgWaterDisplacementDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const turb = root.querySelector("#water-turbulence") as SVGElement
    const tl = gsap.timeline({ repeat: -1, yoyo: true })
    tl.to(turb, {
      attr: { baseFrequency: "0.02 0.07" },
      duration: 5,
      ease: "sine.inOut",
    }).to(turb, {
      attr: { baseFrequency: "0.07 0.02" },
      duration: 5,
      ease: "sine.inOut",
    })
  })

  const cardRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const map = card.querySelector("#water-map") as SVGElement

    const onMove = () => {
      // Create splash ripples by scaling displacement up and spring-settling it
      gsap.to(map, {
        attr: { scale: 35 },
        duration: 0.2,
        ease: "power2.out",
        onComplete: () => {
          gsap.to(map, {
            attr: { scale: 12 },
            duration: 0.8,
            ease: "power3.out",
          })
        },
      })
    }

    card.addEventListener("pointermove", onMove)
    return () => card.removeEventListener("pointermove", onMove)
  }, [])

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid px-6">
      <div
        ref={cardRef}
        className="water-card group relative flex h-32 w-52 overflow-hidden rounded-2xl border border-[var(--accent-rose)]/40 shadow-xl cursor-pointer"
        style={{
          filter: "url(#water-filter)",
          background: "linear-gradient(135deg, var(--accent-rose) 0%, var(--accent-violet) 50%, var(--accent-emerald) 100%)",
        }}
      >
        {/* SVG Filter Definition */}
        <svg className="absolute w-0 h-0">
          <defs>
            <filter id="water-filter" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence
                id="water-turbulence"
                type="fractalNoise"
                baseFrequency="0.04 0.04"
                numOctaves="2"
                result="noise"
              />
              <feDisplacementMap
                id="water-map"
                in="SourceGraphic"
                in2="noise"
                scale="12"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        {/* Card Content (deformed by filter) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/10 backdrop-blur-[2px]">
          <div className="text-3xl filter drop-shadow-md">🌊</div>
          <div className="mt-1 text-sm font-black text-white uppercase tracking-wider drop-shadow-md">
            Water Ripple
          </div>
          <div className="text-[10px] font-bold text-white/70 tracking-widest uppercase drop-shadow-md">
            move pointer
          </div>
        </div>
      </div>
    </div>
  )
}




export function SvgCheckmarkDrawDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const circle = root.querySelector(".check-circle") as SVGGeometryElement
    const tick = root.querySelector(".check-tick") as SVGGeometryElement
    const group = root.querySelector(".check-group") as Element

    const lenC = circle.getTotalLength()
    const lenT = tick.getTotalLength()

    gsap.set(circle, { strokeDasharray: lenC, strokeDashoffset: lenC })
    gsap.set(tick, { strokeDasharray: lenT, strokeDashoffset: lenT })
    gsap.set(group, { scale: 0.8 })

    const tl = gsap.timeline()
    tl.to(circle, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" })
    .to(tick, { strokeDashoffset: 0, duration: 0.3, ease: "power2.out" }, "-=0.1")
    .to(group, { scale: 1.15, duration: 0.3, ease: "elastic.out(1, 0.5)" }, "-=0.05")
    .to(group, { scale: 1, duration: 0.2 })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <svg viewBox="0 0 100 100" className="h-32 w-32">
        <g className="check-group" style={{ transformOrigin: "50% 50%" }}>
          <circle className="check-circle" cx="50" cy="50" r="40" fill="none" stroke="var(--accent-emerald)" strokeWidth="4" strokeLinecap="round" />
          <path className="check-tick" d="M32 52 L45 64 L68 38" fill="none" stroke="var(--accent-emerald)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  )
}

export function SvgCircularProgressDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const ring = root.querySelector(".prog-ring") as SVGGeometryElement
    const label = root.querySelector(".prog-label")!
    const len = ring.getTotalLength()

    gsap.set(ring, { strokeDasharray: len, strokeDashoffset: len })

    const obj = { val: 0 }
    gsap.to(ring, { strokeDashoffset: len * 0.25, duration: 1.4, ease: "power2.inOut" })
    gsap.to(obj, {
      val: 75,
      duration: 1.4,
      ease: "power2.inOut",
      onUpdate: () => { label.textContent = Math.floor(obj.val) + "%" },
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center bg-mesh gap-3">
      <svg viewBox="0 0 100 100" className="h-32 w-32 -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <circle className="prog-ring" cx="50" cy="50" r="42" fill="none" stroke="var(--accent-cyan)" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <span className="prog-label text-xl font-black text-gradient absolute">0%</span>
    </div>
  )
}
