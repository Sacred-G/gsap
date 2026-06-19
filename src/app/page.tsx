'use client'

import { useMemo, useState } from "react"
import { Search, Github, Zap, X } from "lucide-react"
import { Hero } from "@/components/gsap/hero"
import { EffectCard } from "@/components/gsap/effect-card"
import { ThemeToggle } from "@/components/gsap/theme-toggle"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { CATEGORIES, EFFECTS, type Category, type Difficulty } from "@/lib/effects"
import { cn } from "@/lib/utils"

type CatFilter = Category | "All"
type DiffFilter = Difficulty | "All"

const DIFFICULTIES: (DiffFilter)[] = ["All", "Easy", "Medium", "Hard"]

export default function Home() {
  const [cat, setCat] = useState<CatFilter>("All")
  const [diff, setDiff] = useState<DiffFilter>("All")
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return EFFECTS.filter((e) => {
      if (cat !== "All" && e.category !== cat) return false
      if (diff !== "All" && e.difficulty !== diff) return false
      if (!q) return true
      return (
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q)) ||
        e.category.toLowerCase().includes(q)
      )
    })
  }, [cat, diff, query])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 glass">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background">
              <Zap className="h-5 w-5" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-black tracking-tight">GSAP Effects</span>
              <span className="text-[10px] font-medium text-muted-foreground">live demo library</span>
            </div>
          </a>
          <nav className="hidden items-center gap-1 md:flex">
            <a href="#library" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              Library
            </a>
            <a href="#categories" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              Categories
            </a>
            <a href="#about" className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              About
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="GitHub">
              <Github className="h-4 w-4" />
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <Hero />

        {/* Library */}
        <section id="library" className="mx-auto max-w-7xl px-6 py-16">
          {/* Section heading */}
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
                The Library
              </div>
              <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                Browse every effect
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Filter by category, difficulty or keyword. Each card runs a live preview — open the
                code panel to copy the GSAP snippet.
              </p>
            </div>
          </div>

          {/* Filter bar */}
          <div id="categories" className="mb-8 space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Category chips */}
              <div className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCat(c.id)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                      cat === c.id
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                    )}
                  >
                    <span className="text-[11px] opacity-70">{c.icon}</span>
                    {c.label}
                  </button>
                ))}
              </div>

              {/* Search + difficulty */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search effects…"
                    className="h-9 w-full rounded-full border-border bg-card pl-9 pr-9 text-sm sm:w-64"
                  />
                  {query && (
                    <button
                      onClick={() => setQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex gap-1.5">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDiff(d)}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                        diff === d
                          ? "border-[var(--accent-amber)] bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Result count */}
            <div className="flex items-center justify-between border-y border-border/60 py-2.5 text-xs text-muted-foreground">
              <span>
                Showing <span className="font-bold text-foreground">{filtered.length}</span> of{" "}
                {EFFECTS.length} effects
                {cat !== "All" && <> in <span className="font-semibold text-foreground">{cat}</span></>}
              </span>
              {(cat !== "All" || diff !== "All" || query) && (
                <button
                  onClick={() => {
                    setCat("All")
                    setDiff("All")
                    setQuery("")
                  }}
                  className="font-semibold text-foreground underline-offset-2 hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((effect) => (
                <EffectCard key={effect.id} effect={effect} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-24 text-center">
              <div className="text-4xl">🔍</div>
              <h3 className="mt-3 text-lg font-bold">No effects found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different keyword or reset the filters.
              </p>
            </div>
          )}
        </section>

        {/* About / how to use */}
        <section id="about" className="border-t border-border/60 bg-card/30">
          <div className="mx-auto max-w-7xl px-6 py-16">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-amber)]" />
                  How it works
                </div>
                <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                  See it run. <br /> Copy the code.
                </h2>
                <p className="mt-3 text-sm text-muted-foreground">
                  Three steps from inspiration to implementation — no setup, no boilerplate.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-3 lg:col-span-2">
                {STEPS.map((s, i) => (
                  <div key={i} className="rounded-2xl border border-border/60 bg-card p-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-foreground text-background text-sm font-black">
                      {i + 1}
                    </div>
                    <h3 className="mt-3 text-sm font-bold">{s.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Getting started code */}
            <div className="mt-10 rounded-2xl border border-border/60 bg-card p-6">
              <h3 className="text-sm font-bold">Quick start</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Install GSAP, register any plugins you need, then paste a snippet from any card.
              </p>
              <pre className="scrollbar-thin mt-4 overflow-x-auto rounded-xl bg-muted/40 p-4 font-mono text-[12.5px] leading-relaxed text-foreground/85">
{`npm install gsap
# or
bun add gsap`}
              </pre>
              <pre className="scrollbar-thin mt-3 overflow-x-auto rounded-xl bg-muted/40 p-4 font-mono text-[12.5px] leading-relaxed text-foreground/85">
{`import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

gsap.from(".fade-up", {
  y: 60, opacity: 0, duration: 1, ease: "power3.out",
  scrollTrigger: { trigger: ".fade-up", start: "top 85%" },
});`}
              </pre>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/60 bg-card/40">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background">
                <Zap className="h-4 w-4" />
              </span>
              <div className="leading-none">
                <div className="text-sm font-black">GSAP Effect Library</div>
                <div className="text-[11px] text-muted-foreground">
                  Live demos & copyable code · built with Next.js & GreenSock
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <a href="#library" className="hover:text-foreground">Library</a>
              <a href="#categories" className="hover:text-foreground">Categories</a>
              <a href="#about" className="hover:text-foreground">How it works</a>
              <a href="https://gsap.com/docs/" target="_blank" rel="noreferrer" className="hover:text-foreground">
                GSAP Docs ↗
              </a>
            </div>
          </div>
          <div className="mt-8 border-t border-border/60 pt-6 text-center text-[11px] text-muted-foreground">
            * MotionPath & ScrollTrigger ship free inside the gsap package. DrawSVG & MorphSVG are
            GSAP Club plugins. © {new Date().getFullYear()} — for demonstration purposes.
          </div>
        </div>
      </footer>
    </div>
  )
}

const STEPS = [
  {
    title: "Pick an effect",
    body: "Browse 23 hand-crafted effects across 7 categories. Filter by difficulty to match your skill level.",
  },
  {
    title: "Watch it run",
    body: "Every preview is live. Hit the replay button to re-trigger the animation as many times as you like.",
  },
  {
    title: "Copy the code",
    body: "Open the code panel and hit copy. Paste the vanilla GSAP snippet straight into your project.",
  },
]
