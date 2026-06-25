'use client'

import gsap from "gsap"
import { TextPlugin } from "gsap/TextPlugin"
import { useDemo, type DemoProps } from "./shared"

gsap.registerPlugin(TextPlugin)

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

/* ---------- TextPlugin Typewriter ---------- */
export function TextPluginTypewriterDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const typed = root.querySelector(".tp-typed") as HTMLElement
    const caret = root.querySelector(".tp-caret") as HTMLElement
    gsap.set(typed, { text: "" })
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
    tl.to(typed, {
      text: "Type. Delete. Repeat.",
      duration: 2,
      ease: "none",
    })
      .to(caret, { opacity: 0, duration: 0.35, repeat: 4, yoyo: true }, "+=0.3")
      .to(typed, { text: "", duration: 0.8, ease: "none" })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="flex items-center font-mono text-xl font-semibold text-foreground sm:text-2xl">
        <span className="tp-typed" />
        <span
          className="tp-caret ml-0.5 inline-block h-6 w-[2px] bg-[var(--accent-emerald)] sm:h-7"
          style={{ boxShadow: "0 0 8px rgba(16,185,129,0.6)" }}
        />
      </div>
    </div>
  )
}

export function TextBlurStaggerDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.fromTo(
      root.querySelectorAll(".blur-char"),
      {
        opacity: 0,
        filter: "blur(12px)",
        y: 20,
      },
      {
        opacity: 1,
        filter: "blur(0px)",
        y: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.04,
      }
    )
  })

  const word = "FOCUS"
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="flex">
        {word.split("").map((c, i) => (
          <span
            key={i}
            className="blur-char text-6xl font-black tracking-tight text-gradient sm:text-7xl"
            style={{ display: "inline-block" }}
          >
            {c}
          </span>
        ))}
      </div>
    </div>
  )
}


export function TextRainbowFlowDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.to(root.querySelector(".rainbow"), {
      backgroundPosition: "200% 50%",
      duration: 2.5,
      ease: "none",
      repeat: -1,
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <span
        className="rainbow text-5xl font-black tracking-tight sm:text-6xl"
        style={{
          display: "inline-block",
          background: "linear-gradient(90deg,#f43f5e,#f59e0b,#10b981,#06b6d4,#6366f1,#ec4899,#f43f5e)",
          backgroundSize: "200% auto",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        GSAP LAB
      </span>
    </div>
  )
}

export function TextGlitchSplitDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
    tl.to(root.querySelector(".g-r"), { x: gsap.utils.random(-7, 7), duration: 0.07, repeat: 3, yoyo: true, ease: "steps(1)" })
      .to(root.querySelector(".g-b"), { x: gsap.utils.random(-7, 7), duration: 0.07, repeat: 3, yoyo: true, ease: "steps(1)" }, 0)
      .to(root.querySelector(".g-base"), { skewX: gsap.utils.random(-5, 5), duration: 0.06, yoyo: true, repeat: 1 }, 0)
      .to(root.querySelectorAll(".g-r, .g-b"), { x: 0, duration: 0.12 }, ">")
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="relative">
        <span className="g-base relative text-5xl font-black tracking-tight text-zinc-100 sm:text-6xl" style={{ display: "inline-block" }}>
          GLITCH
        </span>
        <span
          className="g-r absolute inset-0 text-5xl font-black tracking-tight sm:text-6xl"
          style={{ display: "inline-block", color: "#f43f5e", mixBlendMode: "screen", opacity: 0.8 }}
        >
          GLITCH
        </span>
        <span
          className="g-b absolute inset-0 text-5xl font-black tracking-tight sm:text-6xl"
          style={{ display: "inline-block", color: "#06b6d4", mixBlendMode: "screen", opacity: 0.8 }}
        >
          GLITCH
        </span>
      </div>
    </div>
  )
}

export function TextCounterRollDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const obj = { val: 0 }
    const el = root.querySelector(".counter")!
    gsap.to(obj, {
      val: 2024,
      duration: 1.8,
      ease: "power2.out",
      onUpdate: () => { el.textContent = Math.floor(obj.val).toLocaleString() },
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center bg-mesh gap-2">
      <span className="counter text-5xl font-black tracking-tight text-gradient sm:text-6xl" style={{ display: "inline-block" }}>
        0
      </span>
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        Animations shipped
      </span>
    </div>
  )
}
