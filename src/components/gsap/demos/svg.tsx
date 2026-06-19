'use client'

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
