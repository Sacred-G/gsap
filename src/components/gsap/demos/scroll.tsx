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
