'use client'

import Link from "next/link"
import { 
  Sparkles, 
  Blocks, 
  Activity, 
  Terminal, 
  Code2, 
  ArrowRight,
  MonitorPlay,
  Share2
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
    <section className="relative border-b border-border/60 bg-zinc-950/20 py-20">
      <div className="mx-auto max-w-7xl px-6">
        
        {/* Section Header */}
        <div className="mb-12 text-center md:text-left">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            Discover our toolkit
          </div>
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
            Choose your <span className="text-gradient">creative playground</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Explore components categorized by framework integration, play with animation easings, or experiment inside our sandbox.
          </p>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((sec) => {
            const Icon = sec.icon
            
            return (
              <Link 
                key={sec.title}
                href={sec.link}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-[#090a0f]/60 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-white/10 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] ${sec.span}`}
              >
                {/* Background Ambient Glow on Hover */}
                <div className={`pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${sec.glowClass}`} />
                
                {/* Top content */}
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-white/5 bg-white/5 transition-transform duration-300 group-hover:scale-110 ${sec.accentClass}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    {sec.featured && (
                      <span className="rounded bg-cyan-950 px-2 py-0.5 text-[9px] font-bold text-cyan-400 border border-cyan-850">
                        NEW PLAYGROUND
                      </span>
                    )}
                  </div>
                  
                  <h3 className="mt-6 text-xl font-bold tracking-tight text-white group-hover:text-cyan-400 transition-colors">
                    {sec.title}
                  </h3>
                  
                  <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                    {sec.description}
                  </p>
                </div>

                {/* Bottom link label */}
                <div className="relative z-10 mt-8 flex items-center justify-between text-xs font-semibold text-zinc-500 group-hover:text-white transition-colors">
                  <span>Enter Lab</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
