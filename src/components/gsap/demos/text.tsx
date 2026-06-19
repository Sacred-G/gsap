'use client'

import gsap from "gsap"
import { useDemo, type DemoProps } from "./shared"

export function TextStaggerRevealDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".char"), {
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.06,
    })
  })

  const word = "GSAP"
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="flex">
        {word.split("").map((c, i) => (
          <span
            key={i}
            className="char text-6xl font-black tracking-tight text-gradient sm:text-7xl"
            style={{ display: "inline-block" }}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  )
}

export function TextWaveDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".char"), {
      yPercent: 140,
      duration: 0.9,
      ease: "elastic.out(1, 0.5)",
      stagger: { each: 0.05, from: "center" },
    })
  })

  const word = "WAVE"
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <div className="flex">
        {word.split("").map((c, i) => (
          <span key={i} className="inline-block overflow-hidden">
            <span className="char inline-block text-6xl font-black tracking-tight text-[var(--accent-amber)] sm:text-7xl">
              {c}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

export function TextTypewriterDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const target = root.querySelector(".typed") as HTMLElement
    const fullText = "Hello, GSAP World"
    const proxy = { n: 0 }
    gsap.set(target, { textContent: "" })
    gsap.to(proxy, {
      n: fullText.length,
      duration: 1.6,
      delay: 0.15,
      ease: "none",
      onUpdate: () => {
        target.textContent = fullText.slice(0, Math.round(proxy.n))
      },
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="flex items-center">
        <span className="typed font-mono text-2xl font-semibold text-foreground sm:text-3xl" />
        <span className="ml-1 inline-block h-7 w-[3px] animate-pulse bg-[var(--accent-emerald)] sm:h-9" />
      </div>
    </div>
  )
}

export function TextGradientSlideDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.fromTo(
      root.querySelector(".gradient-text"),
      { backgroundPosition: "0% 50%" },
      {
        backgroundPosition: "200% 50%",
        duration: 3,
        ease: "none",
        repeat: -1,
        yoyo: true,
      }
    )
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-grid">
      <span
        className="gradient-text text-4xl font-black tracking-tight sm:text-5xl"
        style={{
          backgroundImage:
            "linear-gradient(100deg, var(--accent-emerald), var(--accent-amber), var(--accent-rose), var(--accent-emerald))",
          backgroundSize: "200% auto",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        Gradient Flow
      </span>
    </div>
  )
}

export function TextMaskRevealDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.from(root.querySelectorAll(".mask-line"), {
      yPercent: 120,
      duration: 1,
      ease: "power4.out",
      stagger: 0.12,
    })
  })

  const lines = ["Motion is", "design."]
  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center gap-1 bg-mesh">
      {lines.map((l, i) => (
        <div key={i} className="overflow-hidden">
          <span
            className="mask-line block text-4xl font-black tracking-tight text-foreground sm:text-5xl"
            style={{ willChange: "transform" }}
          >
            {l}
          </span>
        </div>
      ))}
    </div>
  )
}
