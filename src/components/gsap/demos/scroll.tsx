'use client'

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useDemo, type DemoProps } from "./shared"

gsap.registerPlugin(ScrollTrigger)

export function ScrollFadeUpDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const el = root.querySelector(".fade-up") as HTMLElement
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        toggleActions: "play none none reverse",
      },
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh px-6">
      <div className="fade-up rounded-2xl border border-[var(--accent-rose)]/40 bg-card/70 px-6 py-5 text-center">
        <div className="text-sm font-semibold text-foreground">Scroll reveals me</div>
        <div className="mt-1 text-[11px] text-muted-foreground">top 90% trigger</div>
      </div>
    </div>
  )
}

export function ScrollParallaxDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.to(root.querySelector(".p-back"), {
      yPercent: -25,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
    })
    gsap.to(root.querySelector(".p-front"), {
      yPercent: 30,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
    })
  })

  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-grid">
      <div className="p-back absolute inset-0 flex items-center justify-center">
        <div className="h-28 w-28 rounded-full bg-[var(--accent-violet)]/25 blur-md" />
      </div>
      <div className="p-front absolute inset-0 flex items-center justify-center">
        <div className="rounded-2xl border border-[var(--accent-violet)]/50 bg-card/80 px-6 py-4 text-center shadow-xl">
          <div className="text-sm font-semibold">Parallax layers</div>
          <div className="text-[11px] text-muted-foreground">scrubbed to scroll</div>
        </div>
      </div>
    </div>
  )
}

export function ScrollCounterDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const el = root.querySelector(".counter") as HTMLElement
    const proxy = { v: 0 }
    gsap.set(el, { textContent: "0" })
    gsap.to(proxy, {
      v: 12480,
      duration: 2,
      ease: "power2.out",
      scrollTrigger: { trigger: root, start: "top 90%" },
      onUpdate: () => {
        el.textContent = Math.round(proxy.v).toLocaleString()
      },
    })
  })

  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center bg-mesh">
      <div className="counter text-5xl font-black tracking-tight text-gradient sm:text-6xl">0</div>
      <div className="mt-2 text-xs text-muted-foreground">Users onboarded</div>
    </div>
  )
}

export function ScrollHorizontalDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const panels = gsap.utils.toArray<HTMLElement>(".panel")
    gsap.to(panels, {
      xPercent: -100 * (panels.length - 1),
      ease: "none",
      scrollTrigger: {
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    })
  })

  const colors = ["var(--accent-emerald)", "var(--accent-amber)", "var(--accent-rose)", "var(--accent-violet)"]
  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-grid">
      <div className="track flex h-full items-center" style={{ width: "100%" }}>
        {colors.map((c, i) => (
          <div key={i} className="panel flex h-full w-full shrink-0 items-center justify-center">
            <div
              className="flex h-24 w-40 items-center justify-center rounded-2xl font-bold text-[oklch(0.16_0.012_260)]"
              style={{ backgroundColor: c, opacity: 0.85 }}
            >
              Panel {i + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Clip-Path Image Reveal ---------- */
export function ClipPathRevealDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const img = root.querySelector(".reveal-img") as HTMLElement
    gsap.set(img, { clipPath: "inset(100% 0% 0% 0%)" })
    gsap.to(img, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.4,
      ease: "power2.out",
      delay: 0.1,
    })
  })

  return (
    <div ref={scope} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh p-6">
      <div
        className="reveal-img relative h-36 w-52 overflow-hidden rounded-2xl border border-[var(--accent-rose)]/40 shadow-2xl"
        style={{ clipPath: "inset(100% 0% 0% 0%)" }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, var(--accent-rose), var(--accent-violet) 60%, var(--accent-emerald))",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-[oklch(0.16_0.012_260)]">
            <div className="text-3xl">🖼️</div>
            <div className="mt-1 text-xs font-bold">Clip-path reveal</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ScrollTextHighlightDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const words = root.querySelectorAll(".hl-word")
    gsap.fromTo(
      words,
      {
        opacity: 0.25,
        color: "var(--muted-foreground)",
      },
      {
        opacity: 1,
        color: "var(--foreground)",
        stagger: 0.1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top 75%",
          end: "bottom 35%",
          scrub: true,
        },
      }
    )
  })

  const text = "Scroll reveals words dynamically as you read down."
  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh px-6 text-center">
      <p className="max-w-[220px] text-lg font-bold leading-snug">
        {text.split(" ").map((w, i) => (
          <span key={i} className="hl-word inline-block mr-1">
            {w}
          </span>
        ))}
      </p>
    </div>
  )
}

export function ScrollLineConnectDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const line = root.querySelector(".connect-line") as HTMLElement
    const node1 = root.querySelector(".node-1") as HTMLElement
    const node2 = root.querySelector(".node-2") as HTMLElement
    const node3 = root.querySelector(".node-3") as HTMLElement

    // Reset styles
    gsap.set(line, { scaleY: 0 })
    gsap.set([node1, node2, node3], { backgroundColor: "var(--muted)", scale: 1 })

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top 70%",
        end: "bottom 30%",
        scrub: true,
      },
    })

    tl.to(line, { scaleY: 1, ease: "none" })
      .to(node1, { backgroundColor: "var(--accent-emerald)", scale: 1.22, duration: 0.15 }, 0.18)
      .to(node2, { backgroundColor: "var(--accent-emerald)", scale: 1.22, duration: 0.15 }, 0.5)
      .to(node3, { backgroundColor: "var(--accent-emerald)", scale: 1.22, duration: 0.15 }, 0.82)
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh px-6 py-4">
      <div className="relative flex flex-col justify-between h-[120px] w-5">
        {/* Track Line */}
        <div className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 bg-muted/40" />
        
        {/* Animated Fill Line */}
        <div className="connect-line absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 origin-top bg-[var(--accent-emerald)]" style={{ transform: "scaleY(0)" }} />

        {/* Nodes */}
        <div className="node-1 relative z-10 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-bold text-[oklch(0.16_0.012_260)] shadow-md">
          1
        </div>
        <div className="node-2 relative z-10 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-bold text-[oklch(0.16_0.012_260)] shadow-md">
          2
        </div>
        <div className="node-3 relative z-10 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-muted text-[10px] font-bold text-[oklch(0.16_0.012_260)] shadow-md">
          3
        </div>
      </div>
    </div>
  )
}



export function ScrollRevealGridDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    gsap.fromTo(root.querySelectorAll(".grid-card"),
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: { each: 0.08, from: "start" } }
    )
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh p-6">
      <div className="grid grid-cols-3 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="grid-card h-16 w-16 rounded-lg border border-border/60 bg-card" style={{ background: `linear-gradient(135deg, hsl(${i * 50}, 70%, 50%), hsl(${i * 50 + 40}, 70%, 40%))` }} />
      ))}
      </div>
    </div>
  )
}

export function ScrollPinnedSectionDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const steps = root.querySelectorAll(".pin-step")
    const tl = gsap.timeline()
    steps.forEach((step, i) => {
      if (i > 0) tl.to(steps[i - 1], { opacity: 0, y: -20, duration: 0.4 })
      tl.fromTo(step, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 })
    })
  })

  return (
    <div ref={scope} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh">
      {["Step 1", "Step 2", "Step 3"].map((s, i) => (
        <div key={i} className="pin-step absolute text-3xl font-black text-gradient" style={{ opacity: i === 0 ? 1 : 0 }}>{s}</div>
      ))}
    </div>
  )
}

export function ScrollHorizontalCardsDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const track = root.querySelector(".h-track")!
    gsap.fromTo(track, { x: 100 }, { x: -180, duration: 1.5, ease: "power2.inOut" })
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center overflow-hidden bg-mesh">
      <div className="h-track flex items-center gap-3 px-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-card h-36 w-28 shrink-0 rounded-xl border border-border/60" style={{ background: `linear-gradient(135deg, hsl(${i * 70}, 65%, 45%), hsl(${i * 70 + 30}, 65%, 35%))` }} />
      ))}
      </div>
    </div>
  )
}

export function ParallaxScrollHeroDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const bg = root.querySelector(".hero-bg")!
    const content = root.querySelector(".hero-content")!
    gsap.set(bg, { yPercent: 0 })
    gsap.set(content, { yPercent: 0, opacity: 1 })
    const tl = gsap.timeline()
    tl.to(bg, { yPercent: -20, duration: 1.2, ease: "none" }, 0)
    .to(content, { yPercent: 40, opacity: 0, duration: 1.2, ease: "none" }, 0)
  })

  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-mesh">
      <div className="hero-bg absolute inset-0" style={{ background: "linear-gradient(135deg,#0ea5e9,#6366f1,#ec4899)", backgroundSize: "200% 200%" }} />
      <div className="hero-content absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-black text-white sm:text-4xl">DISCOVER</span>
        <span className="mt-2 text-[11px] font-bold uppercase tracking-widest text-white/70">Scroll to reveal</span>
      </div>
    </div>
  )
}

export function ParallaxStarfieldDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const layers = root.querySelectorAll(".star-layer")
    gsap.set(layers, { yPercent: 0 })
    const tl = gsap.timeline()
    layers.forEach((layer, i) => {
      tl.to(layer, { yPercent: -(i + 1) * 25, duration: 1.5, ease: "none" }, 0)
    })
  })

  // Generate stars per layer
  const layerStars = [12, 18, 24]
  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-[#050507]">
      {layerStars.map((count, li) => (
        <div key={li} className="star-layer absolute inset-0">
          {Array.from({ length: count }).map((_, i) => {
            const size = (li + 1) * 1.5
            return (
              <div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  width: size,
                  height: size,
                  left: `${(i * 37 + li * 13) % 100}%`,
                  top: `${(i * 53 + li * 23) % 100}%`,
                  opacity: 0.3 + li * 0.25,
                }}
              />
            )
          })}
        </div>
      ))}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-black text-white/80">COSMOS</span>
      </div>
    </div>
  )
}

export function ParallaxCardStackDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const cards = root.querySelectorAll(".stack-card")
    gsap.fromTo(cards,
      { y: 80, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, stagger: 0.15, ease: "power3.out" }
    )
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh">
      <div className="relative" style={{ width: 200, height: 160 }}>
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="stack-card absolute rounded-2xl border border-border/60 shadow-lg"
          style={{
            width: 160,
            height: 110,
            left: i * 20,
            top: i * 18,
            background: `linear-gradient(135deg, hsl(${i * 80 + 180}, 60%, 45%), hsl(${i * 80 + 210}, 60%, 35%))`,
            zIndex: i,
          }}
        />
      ))}
      </div>
    </div>
  )
}

export function ParallaxVelocityBlurDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const layers = root.querySelectorAll(".v-layer")
    gsap.set(layers, { y: 0, filter: "blur(0px)" })
    // Simulate a fast scroll past: smear then settle
    const tl = gsap.timeline()
    tl.to(layers, {
      y: (i) => -(i + 1) * 30,
      filter: (i) => `blur(${(i + 1) * 3}px)`,
      duration: 0.3,
      ease: "power2.out",
    })
    .to(layers, {
      y: 0,
      filter: "blur(0px)",
      duration: 0.6,
      ease: "power3.out",
    })
  })

  return (
    <div ref={scope} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="v-layer absolute rounded-2xl border border-border/40"
          style={{
            width: 180 - i * 30,
            height: 110 - i * 15,
            background: `linear-gradient(135deg, hsl(${i * 90 + 200}, 55%, 45%), hsl(${i * 90 + 240}, 55%, 35%))`,
            opacity: 0.85 - i * 0.15,
            zIndex: 3 - i,
          }}
        />
      ))}
      <span className="relative z-10 text-xl font-black text-white/90">Fast scroll</span>
    </div>
  )
}
