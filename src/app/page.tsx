'use client'

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { Search, Github, Zap, X, Star, ArrowUpDown, Shuffle, Download, Upload, Sparkles, Copy, Check, Clock } from "lucide-react"
import { Hero } from "@/components/gsap/hero"
import { FeaturedSections } from "@/components/gsap/featured-sections"
import { EffectCard } from "@/components/gsap/effect-card"
import { ThemeToggle } from "@/components/gsap/theme-toggle"
import { EffectDetailModal } from "@/components/gsap/effect-detail-modal"
import { ScrollProgress } from "@/components/gsap/scroll-progress"
import { BackToTop } from "@/components/gsap/back-to-top"
import { PinnedShowcase } from "@/components/gsap/pinned-showcase"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CATEGORIES, EFFECTS, type Category, type Difficulty, type Effect } from "@/lib/effects"
import { useFavorites } from "@/hooks/use-favorites"
import { useRecentlyViewed } from "@/hooks/use-recently-viewed"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

type CatFilter = Category | "All"
type DiffFilter = Difficulty | "All"
type SortKey = "featured" | "az" | "difficulty" | "favorites"

const DIFFICULTIES: DiffFilter[] = ["All", "Easy", "Medium", "Hard"]

const DIFFICULTY_RANK: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 }

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "az", label: "A → Z" },
  { value: "difficulty", label: "Difficulty" },
  { value: "favorites", label: "Favorites first" },
]

// Static category counts (independent of filters).
const CATEGORY_COUNTS: Record<string, number> = EFFECTS.reduce(
  (acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + 1
    return acc
  },
  {} as Record<string, number>
)

export default function Home() {
  const [cat, setCat] = useState<CatFilter>("All")
  const [diff, setDiff] = useState<DiffFilter>("All")
  const [query, setQuery] = useState("")
  const [favOnly, setFavOnly] = useState(false)
  const [sort, setSort] = useState<SortKey>("featured")
  const [active, setActive] = useState<Effect | null>(null)

  const { favorites, count: favCount } = useFavorites()
  const { recent, track, clear: clearRecent } = useRecentlyViewed()
  const { toast } = useToast()
  const [copiedAll, setCopiedAll] = useState(false)

  // Track when an effect is opened in the modal
  useEffect(() => {
    if (active) track(active.id)
  }, [active, track])

  const recentEffects = recent
    .map((id) => EFFECTS.find((e) => e.id === id))
    .filter((e): e is Effect => !!e)

  const handleCopyAllFavorites = () => {
    const favEffects = EFFECTS.filter((e) => favorites.has(e.id))
    if (favEffects.length === 0) return
    const bundle = favEffects
      .map(
        (e, i) =>
          `// ═══════════════════════════════════════════════\n// ${i + 1}. ${e.title} (${e.category})\n// ═══════════════════════════════════════════════\n${e.code}`
      )
      .join("\n\n\n")
    navigator.clipboard.writeText(bundle).then(() => {
      setCopiedAll(true)
      toast({
        title: "Copied all favorites!",
        description: `${favEffects.length} effect${favEffects.length > 1 ? "s" : ""} (${bundle.length.toLocaleString()} chars) copied to clipboard.`,
      })
      setTimeout(() => setCopiedAll(false), 2000)
    })
  }

  const searchRef = useRef<HTMLInputElement | null>(null)

  // Keyboard shortcut: "/" focuses search, "Esc" clears it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const typing = tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement)?.isContentEditable
      if (e.key === "/" && !typing) {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      }
      if (e.key === "Escape" && !typing && query) {
        setQuery("")
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [query])

  // Deep-link permalinks: open the modal when the URL hash is #effect=<id>
  // and clear the hash when the modal closes.
  useEffect(() => {
    const openFromHash = () => {
      const m = window.location.hash.match(/^#effect=(.+)$/)
      if (m) {
        const eff = EFFECTS.find((e) => e.id === m[1])
        if (eff) {
          setActive(eff)
          // Smooth-scroll the library into view first so the modal context is right
          document.getElementById("library")?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      }
    }
    openFromHash()
    window.addEventListener("hashchange", openFromHash)
    return () => window.removeEventListener("hashchange", openFromHash)
  }, [])

  // When the modal closes, strip the #effect= hash (keep normal anchors like #library).
  const handleOpenChange = (o: boolean) => {
    if (!o) {
      setActive(null)
      if (window.location.hash.startsWith("#effect=")) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search)
      }
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = EFFECTS.filter((e) => {
      if (cat !== "All" && e.category !== cat) return false
      if (diff !== "All" && e.difficulty !== diff) return false
      if (favOnly && !favorites.has(e.id)) return false
      if (!q) return true
      return (
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q)) ||
        e.category.toLowerCase().includes(q)
      )
    })

    const sorted = [...list]
    switch (sort) {
      case "az":
        sorted.sort((a, b) => a.title.localeCompare(b.title))
        break
      case "difficulty":
        sorted.sort((a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty])
        break
      case "favorites":
        sorted.sort((a, b) => Number(favorites.has(b.id)) - Number(favorites.has(a.id)))
        break
      // "featured" keeps registry order
    }
    return sorted
  }, [cat, diff, query, favOnly, sort, favorites])

  const hasFilters = cat !== "All" || diff !== "All" || !!query || favOnly || sort !== "featured"

  const resetFilters = () => {
    setCat("All")
    setDiff("All")
    setQuery("")
    setFavOnly(false)
    setSort("featured")
  }

  const shuffleEffect = () => {
    const random = EFFECTS[Math.floor(Math.random() * EFFECTS.length)]
    setActive(random)
    document.getElementById("library")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  // Navigate prev/next through the full registry (consistent regardless of filters).
  const navigateEffect = (direction: "prev" | "next") => {
    if (!active) return
    const idx = EFFECTS.findIndex((e) => e.id === active.id)
    if (idx === -1) return
    const nextIdx = direction === "prev"
      ? (idx - 1 + EFFECTS.length) % EFFECTS.length
      : (idx + 1) % EFFECTS.length
    setActive(EFFECTS[nextIdx])
    // Keep the URL in sync with the deep-link permalink
    window.history.replaceState(null, "", `#effect=${EFFECTS[nextIdx].id}`)
  }

  // Export favorites to a downloadable JSON file.
  const exportFavorites = () => {
    const data = {
      type: "gsap-effect-library-favorites",
      version: 1,
      exportedAt: new Date().toISOString(),
      favorites: [...favorites],
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "gsap-favorites.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  // Import favorites from a JSON file (merges with existing).
  const importFavorites = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = "application/json,.json"
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result as string)
          if (Array.isArray(data.favorites)) {
            // Merge into localStorage via the useFavorites store
            const existing = new Set<string>(
              JSON.parse(localStorage.getItem("gsap-lib-favorites") || "[]")
            )
            data.favorites.forEach((id: string) => {
              if (typeof id === "string") existing.add(id)
            })
            localStorage.setItem("gsap-lib-favorites", JSON.stringify([...existing]))
            window.dispatchEvent(new Event("gsap-favorites-change"))
          }
        } catch {
          // ignore malformed JSON
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ScrollProgress />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background shadow-[0_12px_30px_-18px_var(--foreground)]">
              <Zap className="h-5 w-5" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-black tracking-[-0.02em]">GSAP Effects</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">motion library</span>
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
            <Link href="/motion" className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--accent-rose)] transition-colors hover:bg-muted hover:text-[var(--accent-rose)]">
              React Primitives
            </Link>
            <Link href="/easing" className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--accent-amber)] transition-colors hover:bg-muted hover:text-[var(--accent-amber)]">
              Easing Lab
            </Link>
            <Link href="/css" className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--accent-violet)] transition-colors hover:bg-muted hover:text-[var(--accent-violet)]">
              CSS Effects
            </Link>
            <Link href="/showcase" className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--accent-emerald)] transition-colors hover:bg-muted hover:text-[var(--accent-emerald)]">
              Showcase
            </Link>
            <Link href="/playground" className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--accent-cyan)] transition-colors hover:bg-muted hover:text-[var(--accent-cyan)] flex items-center gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              Playground
            </Link>
            <Link href="/chat" className="rounded-lg px-3 py-2 text-sm font-semibold text-cyan-400 transition-colors hover:bg-muted hover:text-cyan-300 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              AI Copilot
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="hidden gap-1.5 sm:inline-flex"
              onClick={shuffleEffect}
              aria-label="Show me a random effect"
              title="Surprise me — open a random effect"
            >
              <Shuffle className="h-4 w-4" />
              Shuffle
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="hidden gap-1.5 sm:inline-flex"
              onClick={() => setFavOnly((v) => !v)}
              aria-pressed={favOnly}
            >
              <Star className={cn("h-4 w-4", favOnly ? "fill-[var(--accent-amber)] text-[var(--accent-amber)]" : "")} />
              {favOnly ? "Saved" : "Favorites"}
              {favCount > 0 && (
                <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-bold">{favCount}</span>
              )}
            </Button>
            <Button variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="GitHub">
              <Github className="h-4 w-4" />
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <Hero />

        {/* Explorer Directory Grid */}
        <FeaturedSections />

        {/* Full-bleed pinned horizontal showcase */}
        <PinnedShowcase />

        {/* Library */}
        <section id="library" className="relative mx-auto max-w-7xl px-6 py-20">
          <div className="pointer-events-none absolute inset-x-6 top-10 -z-10 h-64 rounded-[3rem] bg-gradient-to-br from-[var(--accent-emerald)]/8 via-[var(--accent-cyan)]/8 to-transparent blur-3xl" />
          {/* Section heading */}
          <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground shadow-sm backdrop-blur-xl">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
                Effect registry
              </div>
              <h2 className="text-3xl font-black tracking-[-0.03em] sm:text-5xl">
                Browse every production pattern.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                Filter by category, difficulty or keyword. Each card runs a live preview — star your
                favorites, expand any demo, then copy the code.
              </p>
            </div>
          </div>

          {/* Filter bar */}
          <div id="categories" className="mb-8 space-y-4 rounded-[1.75rem] border border-border/70 bg-card/75 p-4 shadow-sm backdrop-blur-xl">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              {/* Category chips */}
              <div className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {CATEGORIES.map((c) => {
                  const n = c.id === "All" ? EFFECTS.length : CATEGORY_COUNTS[c.id] || 0
                  const isActive = cat === c.id
                  return (
                    <button
                      key={c.id}
                      onClick={() => setCat(c.id)}
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                        isActive
                          ? "border-foreground bg-foreground text-background shadow-sm"
                          : "border-border bg-background/55 text-muted-foreground hover:border-foreground/35 hover:bg-background hover:text-foreground"
                      )}
                    >
                      <span className="text-[11px] opacity-70">{c.icon}</span>
                      {c.label}
                      <span
                        className={cn(
                          "ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                          isActive ? "bg-background/20 text-background" : "bg-muted text-muted-foreground"
                        )}
                      >
                        {n}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Search + difficulty + sort */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={searchRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search effects…  (press /)"
                    className="h-9 w-full rounded-full border-border bg-background/70 pl-9 pr-9 text-sm shadow-sm sm:w-64"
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
                          : "border-border bg-background/55 text-muted-foreground hover:bg-background hover:text-foreground"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                {/* Sort */}
                <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                  <SelectTrigger
                    aria-label="Sort effects"
                    className="h-9 w-[150px] shrink-0 rounded-full border-border bg-background/70 text-sm font-semibold shadow-sm"
                  >
                    <ArrowUpDown className="mr-1.5 h-3.5 w-3.5 text-muted-foreground" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Result count + favorites toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              <span>
                Showing <span className="font-bold text-foreground">{filtered.length}</span> of{" "}
                {EFFECTS.length} effects
                {cat !== "All" && <> in <span className="font-semibold text-foreground">{cat}</span></>}
                {favOnly && <> · <span className="font-semibold text-[var(--accent-amber)]">favorites only</span></>}
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setFavOnly((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all",
                    favOnly
                      ? "border-[var(--accent-amber)] bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]"
                      : "border-border text-muted-foreground hover:text-foreground"
                  )}
                  aria-pressed={favOnly}
                >
                  <Star className={cn("h-3.5 w-3.5", favOnly ? "fill-[var(--accent-amber)]" : "")} />
                  Favorites
                  {favCount > 0 && <span className="tabular-nums">({favCount})</span>}
                </button>
                {favCount > 0 && (
                  <>
                    <button
                      onClick={handleCopyAllFavorites}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-all hover:text-foreground"
                      title="Copy all favorite effects' code to clipboard"
                    >
                      {copiedAll ? <Check className="h-3.5 w-3.5 text-[var(--accent-emerald)]" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedAll ? "Copied!" : "Copy all"}
                    </button>
                    <button
                      onClick={exportFavorites}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-all hover:text-foreground"
                      title="Export favorites as JSON"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export
                    </button>
                  </>
                )}
                <button
                  onClick={importFavorites}
                  className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-all hover:text-foreground"
                  title="Import favorites from JSON"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import
                </button>
                {hasFilters && (
                  <button
                    onClick={resetFilters}
                    className="font-semibold text-foreground underline-offset-2 hover:underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Recently viewed */}
          {!hasFilters && recentEffects.length > 1 && (
            <div className="mb-8">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                    Recently viewed
                  </h3>
                  <span className="text-[10px] font-mono text-muted-foreground/60">
                    {recentEffects.length}
                  </span>
                </div>
                <button
                  onClick={clearRecent}
                  className="text-[11px] font-semibold text-muted-foreground/60 hover:text-foreground transition-colors"
                >
                  Clear
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {recentEffects.slice(0, 5).map((effect) => (
                  <button
                    key={effect.id}
                    onClick={() => setActive(effect)}
                    className="group flex flex-col gap-2 rounded-2xl border border-border/70 bg-card/75 p-4 text-left shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground/60">
                        {effect.category}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground/40">
                        #{effect.id.split("-")[0]}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-foreground leading-tight group-hover:text-foreground">
                      {effect.title}
                    </h4>
                    <p className="text-[11px] leading-relaxed text-muted-foreground line-clamp-2">
                      {effect.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((effect) => (
                <EffectCard key={effect.id} effect={effect} onOpen={setActive} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-border bg-card/50 py-24 text-center">
              <div className="text-4xl">{favOnly && favCount === 0 ? "★" : "🔍"}</div>
              <h3 className="mt-3 text-lg font-bold">
                {favOnly && favCount === 0 ? "No favorites yet" : "No effects found"}
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {favOnly && favCount === 0
                  ? "Tap the star on any effect to save it here for quick access."
                  : "Try a different keyword or reset the filters."}
              </p>
              {hasFilters && (
                <button
                  onClick={resetFilters}
                  className="mt-4 rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                >
                  Reset filters
                </button>
              )}
            </div>
          )}
        </section>

        {/* About / how to use */}
        <section id="about" className="border-t border-border/70 bg-card/35">
          <div className="mx-auto max-w-7xl px-6 py-16">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/60 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-amber)]" />
                  How it works
                </div>
                <h2 className="text-3xl font-black tracking-[-0.03em] sm:text-5xl">
                  See it run. <br /> Copy the code.
                </h2>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  Four steps from inspiration to implementation — no setup, no boilerplate.
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
                {STEPS.map((s, i) => (
                  <div key={i} className="rounded-3xl border border-border/70 bg-background/55 p-5 shadow-sm backdrop-blur-xl">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background text-sm font-black shadow-sm">
                      {i + 1}
                    </div>
                    <h3 className="mt-3 text-sm font-bold">{s.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Getting started code */}
            <div className="mt-10 overflow-hidden rounded-3xl border border-border/70 bg-background/60 p-6 shadow-sm backdrop-blur-xl">
              <h3 className="text-sm font-bold">Quick start</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Install GSAP, register any plugins you need, then paste a snippet from any card.
              </p>
              <pre className="scrollbar-thin mt-4 overflow-x-auto rounded-2xl border border-border/60 bg-muted/40 p-4 font-mono text-[12.5px] leading-relaxed text-foreground/85">
{`npm install gsap
# or
bun add gsap`}
              </pre>
              <pre className="scrollbar-thin mt-3 overflow-x-auto rounded-2xl border border-border/60 bg-muted/40 p-4 font-mono text-[12.5px] leading-relaxed text-foreground/85">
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
      <footer className="mt-auto border-t border-border/70 bg-card/45">
        <div className="mx-auto max-w-7xl px-6 py-12">
          {/* Top: brand + stats + nav */}
          <div className="grid gap-8 md:grid-cols-3">
            {/* Brand */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background shadow-sm">
                  <Zap className="h-4 w-4" />
                </span>
                <div className="leading-none">
                  <div className="text-sm font-black tracking-[-0.02em]">GSAP Effect Library</div>
                  <div className="text-[11px] text-muted-foreground">
                    Live demos & copyable code · built with Next.js & GreenSock
                  </div>
                </div>
              </div>
              <p className="max-w-xs text-[12px] leading-relaxed text-muted-foreground">
                A curated, production-ready collection of {EFFECTS.length} GSAP animation effects.
                Every demo runs live in your browser — copy the code and ship it.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-border/70 bg-background/50 p-3 text-center shadow-sm backdrop-blur-xl">
                <div className="text-xl font-black text-foreground">{EFFECTS.length}</div>
                <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Effects</div>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/50 p-3 text-center shadow-sm backdrop-blur-xl">
                <div className="text-xl font-black text-foreground">{CATEGORY_COUNT}</div>
                <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Categories</div>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/50 p-3 text-center shadow-sm backdrop-blur-xl">
                <div className="text-xl font-black text-foreground">12+</div>
                <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Plugins</div>
              </div>
            </div>

            {/* Nav + plugins */}
            <div className="flex flex-col gap-3">
              <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Explore</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                <a href="#library" className="text-muted-foreground transition-colors hover:text-foreground">Library</a>
                <a href="#categories" className="text-muted-foreground transition-colors hover:text-foreground">Categories</a>
                <a href="#about" className="text-muted-foreground transition-colors hover:text-foreground">How it works</a>
                <Link href="/showcase" className="font-semibold text-[var(--accent-emerald)] transition-colors hover:text-[var(--accent-emerald)]">
                  Showcase Lab
                </Link>
                <Link href="/playground" className="font-semibold text-[var(--accent-cyan)] transition-colors hover:text-[var(--accent-cyan)]">
                  Playground
                </Link>
                <a href="https://gsap.com/docs/" target="_blank" rel="noreferrer" className="text-muted-foreground transition-colors hover:text-foreground">
                  GSAP Docs ↗
                </a>
              </div>
              <div className="mt-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Plugins used</div>
              <div className="flex flex-wrap gap-1.5">
                {["ScrollTrigger", "SplitText", "Flip", "MorphSVG", "DrawSVG", "Draggable", "Observer", "CustomEase", "MotionPath", "Inertia", "ScrambleText", "Text"].map((p) => (
                  <span key={p} className="rounded-md border border-border/70 bg-background/45 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-center sm:flex-row sm:text-left">
            <div className="text-[11px] text-muted-foreground">
              All GSAP plugins are <span className="font-semibold text-foreground">100% free</span> since v3.13. Favorites are stored locally in your browser.
            </div>
            <div className="text-[11px] text-muted-foreground">
              © {new Date().getFullYear()} GSAP Effect Library — for demonstration purposes.
            </div>
          </div>
        </div>
      </footer>

      {/* Detail modal (single instance, driven by `active`) */}
      <EffectDetailModal
        effect={active}
        open={!!active}
        onOpenChange={handleOpenChange}
        onNavigate={navigateEffect}
      />

      <BackToTop />
    </div>
  )
}

const EFFECT_COUNT = EFFECTS.length
const CATEGORY_COUNT = CATEGORIES.filter((c) => c.id !== "All").length

const STEPS = [
  {
    title: "Pick an effect",
    body: `Browse ${EFFECT_COUNT} hand-crafted effects across ${CATEGORY_COUNT} categories — from basics to SplitText, Flip, MorphSVG, DrawSVG, Draggable, Observer, CustomEase & ScrollSmoother. Filter, search, sort, shuffle, navigate with arrow keys, or share via permalink.`,
  },
  {
    title: "Watch it run",
    body: "Every preview is live. Hit replay to re-trigger, or click Expand to open a fullscreen demo with the full code.",
  },
  {
    title: "Star your favorites",
    body: "Tap the star on any card to save it. Your favorites persist across sessions and filter instantly with one click.",
  },
  {
    title: "Copy the code",
    body: "Open the code panel and hit copy. Paste the vanilla GSAP snippet straight into your project — no boilerplate.",
  },
]
