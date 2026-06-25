'use client'

import Link from "next/link"
import { 
  Sparkles, 
  Blocks, 
  Activity, 
  Terminal, 
  Code2, 
  ArrowRight,
  MonitorPlay
} from "lucide-react"

const SECTIONS = [
  {
    title: "3D Hybrid Showcase",
    description: "Jaw-dropping 3D scroll experiences (Snakes, Rollercoasters, Waves, Planes) blending GSAP timelines with CSS 3D matrices.",
    link: "/showcase",
    icon: MonitorPlay,
    accentClass: "text-[var(--accent-emerald)] hover:border-[var(--accent-emerald)]/30",
    glowClass: "group-hover:bg-[var(--accent-emerald)]/5",
    color: "emerald",
    span: "col-span-1"
  },
  {
    title: "React Motion Primitives",
    description: "Sleek, copy-paste Framer Motion layouts, spring physics inputs, and the brand-new Screen Transition primitives.",
    link: "/motion",
    icon: Blocks,
    accentClass: "text-[var(--accent-rose)] hover:border-[var(--accent-rose)]/30",
    glowClass: "group-hover:bg-[var(--accent-rose)]/5",
    color: "rose",
    span: "col-span-1"
  },
  {
    title: "Easing & Physics Lab",
    description: "Visually simulate spring dynamics, design custom Cubic Bezier curves, and export parameters directly to GSAP/Framer Motion.",
    link: "/easing",
    icon: Activity,
    accentClass: "text-[var(--accent-amber)] hover:border-[var(--accent-amber)]/30",
    glowClass: "group-hover:bg-[var(--accent-amber)]/5",
    color: "amber",
    span: "col-span-1"
  },
  {
    title: "Interactive Monaco Lab",
    description: "A live, in-browser CodePen-style playground preloaded with GSAP. Edit HTML/CSS/JS, debug logs, and export sketches via shareable links.",
    link: "/playground",
    icon: Terminal,
    accentClass: "text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)]/35",
    glowClass: "group-hover:bg-[var(--accent-cyan)]/8",
    color: "cyan",
    span: "lg:col-span-2 col-span-1",
    featured: true
  },
  {
    title: "Pure CSS Effects",
    description: "High-performance native CSS styles, transition animations, and scroll-timeline properties without Javascript weight.",
    link: "/css",
    icon: Code2,
    accentClass: "text-[var(--accent-violet)] hover:border-[var(--accent-violet)]/30",
    glowClass: "group-hover:bg-[var(--accent-violet)]/5",
    color: "violet",
    span: "col-span-1"
  }
]

export function FeaturedSections() {
  return (
    <section className="relative overflow-hidden border-b border-border/70 bg-card/20 py-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />
      <div className="pointer-events-none absolute -right-32 top-10 h-72 w-72 rounded-full bg-[var(--accent-cyan)]/10 blur-3xl" />
      <div className="mx-auto max-w-7xl px-6">
        
        {/* Section Header */}
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground shadow-sm backdrop-blur-xl">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              Motion toolkit
            </div>
            <h2 className="max-w-2xl text-3xl font-black tracking-[-0.03em] sm:text-5xl">
              One library, multiple workflows.
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-muted-foreground md:text-right">
            Move from inspiration to implementation with dedicated labs for GSAP, React motion,
            CSS-only effects, easing design, and live code exploration.
          </p>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon
            
            return (
              <Link 
                key={sec.title}
                href={sec.link}
                className={`group relative min-h-[17rem] overflow-hidden rounded-[1.75rem] border border-border/70 bg-card/70 p-7 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-[0_28px_80px_-42px_var(--foreground)] ${sec.span}`}
              >
                {/* Background Ambient Glow on Hover */}
                <div className={`pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${sec.glowClass}`} />
                <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full border border-foreground/10" />
                <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-foreground/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                
                {/* Top content */}
                <div className="relative z-10 flex h-full flex-col">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-border/70 bg-background/60 shadow-sm transition-transform duration-300 group-hover:scale-105 ${sec.accentClass}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    {sec.featured && (
                      <span className="rounded-full border border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan)]/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-[var(--accent-cyan)]">
                        NEW PLAYGROUND
                      </span>
                    )}
                  </div>
                   
                  <h3 className="mt-7 text-xl font-black tracking-[-0.02em] text-foreground transition-colors group-hover:text-[var(--accent-cyan)]">
                    {sec.title}
                  </h3>
                   
                  <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
                    {sec.description}
                  </p>

                  <div className="mt-auto pt-8">
                    <div className="flex items-center justify-between border-t border-border/60 pt-4 text-xs font-bold text-muted-foreground transition-colors group-hover:text-foreground">
                      <span>Open workspace</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
