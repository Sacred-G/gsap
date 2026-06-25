'use client'

import gsap from "gsap"
import { useDemo, type DemoProps } from "./shared"

export function TimelineHeroDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } })
    tl.from(root.querySelector(".hero-eyebrow"), { y: 20, opacity: 0, duration: 0.6 })
      .from(root.querySelector(".hero-title"), { y: 40, opacity: 0, duration: 0.8 }, "-=0.3")
      .from(root.querySelector(".hero-desc"), { y: 20, opacity: 0, duration: 0.6 }, "-=0.4")
      .from(root.querySelector(".hero-cta"), { y: 20, opacity: 0, duration: 0.5 }, "-=0.3")
      .from(
        root.querySelector(".hero-badge"),
        { scale: 0, duration: 0.5, ease: "back.out(2)" },
        "-=0.2"
      )
  })

  return (
    <div ref={scope} className="flex h-full w-full flex-col items-center justify-center gap-2 bg-mesh px-8 text-center">
      <div className="hero-eyebrow rounded-full border border-[var(--accent-emerald)]/40 px-3 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--accent-emerald)]">
        New
      </div>
      <div className="hero-title text-3xl font-black tracking-tight text-gradient sm:text-4xl">Build motion</div>
      <div className="hero-desc max-w-[16rem] text-xs text-muted-foreground">
        Choreographed timelines bring interfaces to life.
      </div>
      <div className="hero-cta mt-1 rounded-full bg-foreground px-4 py-1.5 text-xs font-semibold text-background">
        Get started
      </div>
      <div className="hero-badge mt-1 text-lg">🚀</div>
    </div>
  )
}

export function TimelineLoaderDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const tl = gsap.timeline()
    tl.set(root.querySelector(".loader"), { yPercent: 0 })
      .set(root.querySelector(".bar"), { scaleX: 0 })
      .set(root.querySelector(".counter"), { textContent: "0" })
      .to(root.querySelector(".bar"), { scaleX: 1, duration: 1.4, ease: "power2.inOut" })
      .to(
        root.querySelector(".counter"),
        { textContent: 100, duration: 1.4, snap: { textContent: 1 }, ease: "power2.inOut" },
        0
      )
      .to(root.querySelector(".loader"), { yPercent: -100, duration: 0.8, ease: "power3.inOut" })
      .from(root.querySelector(".content"), { opacity: 0, y: 20, duration: 0.6 })
  })

  return (
    <div ref={scope} className="relative h-full w-full overflow-hidden bg-grid">
      <div className="content absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="text-3xl">📦</div>
          <div className="mt-1 text-sm font-semibold">Content revealed</div>
        </div>
      </div>
      <div className="loader absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background">
        <div className="counter text-2xl font-black text-gradient">0</div>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-muted">
          <div className="bar h-full origin-left rounded-full bg-[var(--accent-emerald)]" />
        </div>
      </div>
    </div>
  )
}

export function EntranceElasticBounceDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const tl = gsap.timeline()
    tl.from(root.querySelector(".ball"), {
      y: -220,
      duration: 1.3,
      ease: "bounce.out",
    })
    tl.from(
      root.querySelector(".ball"),
      { scale: 0, duration: 1.1, ease: "elastic.out(1, 0.5)" },
      0
    )
    tl.to(
      root.querySelector(".ball"),
      {
        scaleY: 0.75,
        scaleX: 1.2,
        duration: 0.12,
        ease: "power2.out",
        transformOrigin: "50% 100%",
      },
      1.25
    ).to(root.querySelector(".ball"), {
      scaleY: 1,
      scaleX: 1,
      duration: 0.2,
      ease: "elastic.out(1, 0.4)",
    })
  })

  return (
    <div ref={scope} className="relative flex h-full w-full items-end justify-center bg-mesh pb-10">
      <div className="absolute bottom-9 h-[2px] w-40 bg-border" />
      <div
        className="ball mb-[18px] h-16 w-16 rounded-full"
        style={{
          background: "radial-gradient(circle at 30% 30%, var(--accent-amber), var(--accent-rose))",
          boxShadow: "0 10px 30px -6px rgba(244,63,94,0.5)",
        }}
      />
    </div>
  )
}

export function TimelinePreloaderDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const obj = { val: 0 }
    const count = root.querySelector(".pre-count")!
    const bar = root.querySelector(".pre-bar")!
    const overlay = root.querySelector(".pre-overlay")!
    const content = root.querySelector(".pre-content")!

    const tl = gsap.timeline()
    tl.set(overlay, { yPercent: 0 })
    .set(bar, { scaleX: 0 })
    .set(content, { opacity: 0, y: 20 })

    tl.to(obj, {
      val: 100, duration: 1.5, ease: "power2.inOut",
      onUpdate: () => { count.textContent = Math.floor(obj.val).toString() },
    })
    .to(bar, { scaleX: 1, duration: 1.5, ease: "power2.inOut" }, 0)
    .to(overlay, { yPercent: -100, duration: 0.6, ease: "power4.inOut" })
    .to(content, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, "-=0.2")
  })

  return (
    <div ref={scope} className="relative flex h-full w-full items-center justify-center overflow-hidden bg-mesh">
      <div className="pre-overlay absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0b0b0f]">
        <span className="pre-count text-5xl font-black text-gradient">0</span>
        <div className="mt-4 h-1 w-40 overflow-hidden rounded-full bg-zinc-800">
          <div className="pre-bar h-full w-full origin-left" style={{ background: "var(--accent-emerald)" }} />
        </div>
      </div>
      <span className="pre-content text-2xl font-bold text-zinc-200">Loaded</span>
    </div>
  )
}

export function TimelineStaggerCardsDemo({ trigger }: DemoProps) {
  const scope = useDemo(trigger, (root) => {
    const cards = root.querySelectorAll(".deal-card")
    gsap.set(cards, { x: 0, y: 0, rotation: 0, opacity: 0 })

    const tl = gsap.timeline()
    tl.to(cards, { opacity: 1, duration: 0.3, stagger: { each: 0.1 }, ease: "back.out(1.7)" })
    .to(cards, {
      x: (i) => (i - 2) * 80,
      rotation: (i) => (i - 2) * 5,
      duration: 0.5,
      stagger: 0.08,
      ease: "power3.out",
    }, "-=0.15")
  })

  return (
    <div ref={scope} className="flex h-full w-full items-center justify-center bg-mesh perspective-[1000px]">
      <div className="relative" style={{ transformStyle: "preserve-3d" }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="deal-card absolute h-28 w-20 rounded-xl border border-border/60 shadow-lg"
          style={{ background: `linear-gradient(135deg, hsl(${i * 50}, 60%, 45%), hsl(${i * 50 + 30}, 60%, 35%))` }}
        />
      ))}
      </div>
    </div>
  )
}
