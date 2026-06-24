'use client'

import gsap from "gsap"
import { MotionPathPlugin } from "gsap/MotionPathPlugin"
import { useDemo, type DemoProps } from "./shared"

gsap.registerPlugin(MotionPathPlugin)

export function MotionPathFlightDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.to(root.querySelector(".plane"), {
      motionPath: {
        path: root.querySelector("#flightPath") as SVGPathElement,
        align: "#flightPath",
        alignOrigin: [0.5, 0.5],
        autoRotate: true,
      },
      duration: 4,
      ease: "power1.inOut",
      repeat: -1,
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <svg viewBox="0 0 320 180" className="h-full w-full max-w-[340px]">
        <path
          id="flightPath"
          d="M20,150 C80,20 160,160 200,80 S300,30 300,90"
          fill="none"
          stroke="var(--accent-amber)"
          strokeWidth="2"
          strokeDasharray="4 6"
          opacity="0.6"
        />
        <g className="plane">
          <path
            d="M-10,0 L10,-6 L6,0 L10,6 Z"
            fill="var(--accent-emerald)"
            style={{ filter: "drop-shadow(0 0 6px rgba(16,185,129,0.7))" }}
          />
        </g>
      </svg>
    </div>
  )
}

export function MotionPathTrailDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const dots = gsap.utils.toArray<HTMLElement>(".dot")
    dots.forEach((dot, i) => {
      gsap.to(dot, {
        motionPath: {
          path: root.querySelector("#trailPath") as SVGPathElement,
          align: "#trailPath",
          alignOrigin: [0.5, 0.5],
        },
        duration: 3,
        delay: i * 0.12,
        ease: "none",
        repeat: -1,
      })
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <svg viewBox="0 0 320 180" className="h-full w-full max-w-[340px]">
        <path
          id="trailPath"
          d="M30,90 C90,10 150,170 210,40 S290,150 300,90"
          fill="none"
          stroke="var(--accent-violet)"
          strokeWidth="1.5"
          opacity="0.4"
        />
        {Array.from({ length: 6 }).map((_, i) => (
          <circle
            key={i}
            className="dot"
            r={5 - i * 0.5}
            fill={i === 0 ? "var(--accent-amber)" : "var(--accent-violet)"}
            opacity={1 - i * 0.13}
            style={i === 0 ? { filter: "drop-shadow(0 0 8px rgba(245,158,11,0.9))" } : undefined}
          />
        ))}
      </svg>
    </div>
  )
}

export function MotionPathScrollDrawDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const path = root.querySelector("#scrollDrawPath") as SVGPathElement
    const follower = root.querySelector(".scroll-follower") as HTMLElement
    const len = path.getTotalLength()

    // Initialize stroke settings
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    })

    tl.to(path, { strokeDashoffset: 0, ease: "none" })
      .to(
        follower,
        {
          motionPath: {
            path: path,
            align: path,
            alignOrigin: [0.5, 0.5],
          },
          ease: "none",
        },
        0
      )
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid px-6">
      <svg viewBox="0 0 320 180" className="h-full w-full max-w-[340px]">
        {/* Faint guide line */}
        <path
          d="M20,130 C80,30 140,150 200,90 S280,30 300,100"
          fill="none"
          stroke="var(--border)"
          strokeWidth="2"
          opacity="0.3"
        />
        {/* Draw path */}
        <path
          id="scrollDrawPath"
          d="M20,130 C80,30 140,150 200,90 S280,30 300,100"
          fill="none"
          stroke="var(--accent-violet)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Follower Dot */}
        <circle
          className="scroll-follower"
          r="7"
          fill="var(--accent-amber)"
          style={{ filter: "drop-shadow(0 0 8px rgba(245,158,11,0.95))" }}
        />
      </svg>
    </div>
  )
}

