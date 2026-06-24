'use client'

import { useState, useMemo } from "react"
import Link from "next/link"
import { Search, Copy, Check, ArrowLeft, Zap, Blocks, Sparkles, X, Code2, Tags, HelpCircle } from "lucide-react"
import { usePromptCart } from "@/hooks/use-prompt-cart"
import { EFFECTS, CATEGORIES, CATEGORY_META, type CssEffect, type EffectCategory } from "@/lib/csseffects"
import { CodeBlock } from "@/components/gsap/code-block"
import { cn } from "@/lib/utils"
import { CopyMenu } from "./copy-menu"

export function CssEffectsClientPage() {
  const [activeCategory, setActiveCategory] = useState<EffectCategory | "All">("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [inspectingEffect, setInspectingEffect] = useState<CssEffect | null>(null)
  const [activeInspectTab, setActiveInspectTab] = useState<"html" | "css">("html")
  const [copiedState, setCopiedState] = useState<string | null>(null)
  
  const { addItem, removeItem, hasItem } = usePromptCart()

  // Injected CSS block containing all rules from csseffects.ts
  const accumulatedCss = useMemo(() => {
    return EFFECTS.map((eff) => eff.css).join("\n\n")
  }, [])

  // Categories list with counts
  const categoriesWithCounts = useMemo(() => {
    const list = CATEGORIES.map((cat) => {
      const count = EFFECTS.filter((eff) => eff.category === cat).length
      return {
        slug: cat,
        name: cat,
        count,
        meta: CATEGORY_META[cat]
      }
    })
    return [
      {
        slug: "All" as const,
        name: "All Effects",
        count: EFFECTS.length,
        meta: { icon: "✥", blurb: "View entire library", accent: "from-zinc-500 to-zinc-400" }
      },
      ...list
    ]
  }, [])

  // Filtered effects list based on category & search terms
  const filteredEffects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return EFFECTS.filter((eff) => {
      const matchCategory = activeCategory === "All" || eff.category === activeCategory
      const matchSearch = !query || 
        eff.title.toLowerCase().includes(query) ||
        eff.description.toLowerCase().includes(query) ||
        eff.tags.some(t => t.toLowerCase().includes(query))
      return matchCategory && matchSearch
    })
  }, [activeCategory, searchQuery])

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedState(id)
    setTimeout(() => setCopiedState(null), 1800)
  }

  return (
    <div className="flex min-h-screen bg-[#070708] text-foreground select-none font-sans overflow-x-hidden">
      
      {/* Dynamic Style Injection */}
      <style dangerouslySetInnerHTML={{ __html: accumulatedCss }} />

      {/* Grid Pattern Background */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.05] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:28px_28px]" />

      <div className="relative z-10 flex flex-col w-full">
        
        {/* Navigation Header */}
        <header className="sticky top-0 z-40 border-b border-white/5 bg-[#070708]/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <a href="/" className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background transition-transform hover:scale-105 active:scale-95">
                <Zap className="h-5 w-5" />
              </a>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-black tracking-tight uppercase">CSS Effects Lab</span>
                <span className="text-[10px] text-muted-foreground mt-0.5">Native stylesheet & keyframe triggers</span>
              </div>
            </div>
            
            <nav className="flex items-center gap-3">
              <Link href="/motion" className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-all hover:bg-white/10">
                React Primitives
              </Link>
              <Link href="/easing" className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-all hover:bg-white/10">
                Easing Lab
              </Link>
              <Link href="/showcase" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-rose)]/20 bg-[var(--accent-rose)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-rose)] hover:text-rose-400 transition-all hover:bg-[var(--accent-rose)]/25">
                Showcase
              </Link>
              <Link href="/playground" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/20 bg-[var(--accent-cyan)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-cyan)] hover:text-cyan-405 transition-all hover:bg-[var(--accent-cyan)]/25">
                <Sparkles className="h-3.5 w-3.5" />
                Playground
              </Link>
              <Link href="/chat" className="flex items-center gap-1.5 rounded-full border border-cyan-500/20 bg-cyan-950/10 px-4 py-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-all hover:bg-cyan-950/25">
                <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                AI Copilot
              </Link>
            </nav>
          </div>
        </header>

        {/* Sidebar & Grid Layout */}
        <div className="flex flex-1 flex-col md:flex-row">
          
          {/* Left Filters Sidebar */}
          <aside className="w-full md:w-[280px] shrink-0 border-r border-white/5 bg-[#08080a] flex flex-col p-4 gap-4">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search styles/tags..."
                className="w-full h-10 rounded-xl border border-white/5 bg-zinc-900/50 pl-10 pr-4 text-xs text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-white/20 transition-all"
              />
            </div>

            {/* Sidebar list of categories */}
            <div className="flex-1 overflow-y-auto space-y-1 scrollbar-thin pr-1 max-h-[300px] md:max-h-[calc(100vh-170px)]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 px-2 block mb-2">Categories</span>
              {categoriesWithCounts.map((category) => {
                const isActive = activeCategory === category.slug
                return (
                  <button
                    key={category.slug}
                    onClick={() => setActiveCategory(category.slug)}
                    className={cn(
                      "w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold tracking-wide transition-all",
                      isActive
                        ? "bg-white/5 text-white border-l-2 border-[var(--accent-rose)] font-bold pl-3.5"
                        : "text-zinc-400 hover:bg-white/[0.02] hover:text-zinc-200"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-zinc-500 font-mono text-[13px]">{category.meta.icon}</span>
                      <span>{category.name}</span>
                    </div>
                    <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[9px] font-bold text-zinc-500">
                      {category.count}
                    </span>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Right Main Grid */}
          <main className="flex-1 bg-[#09090b] p-6 md:p-8 flex flex-col gap-6 max-h-[calc(100vh-64px)] overflow-y-auto scrollbar-thin">
            
            {/* Header info */}
            <div>
              <span className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                Pure Stylesheet Catalog
              </span>
              <h1 className="text-3xl font-black tracking-tight text-white mt-1 uppercase">
                CSS Animation Stage
              </h1>
              <p className="text-zinc-400 text-xs mt-2 max-w-xl font-medium leading-relaxed">
                Lightweight micro-interactions built with raw HTML structures and namespaced CSS animations. Zero third-party script requirements.
              </p>
            </div>

            {/* Grid of effects */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEffects.map((eff) => (
                <div key={eff.id} className="rounded-2xl border border-white/5 bg-[#0b0b0d] p-4 flex flex-col justify-between gap-4 group hover:border-white/10 transition-all">
                  
                  {/* Visual Render Stage */}
                  <div className={cn(
                    "flex-1 min-h-[160px] rounded-xl flex items-center justify-center relative overflow-hidden border border-white/[0.02] p-6 shadow-inner",
                    eff.stageClassName || "bg-zinc-950/50"
                  )}>
                    {/* Render raw HTML snippets directly */}
                    <div
                      dangerouslySetInnerHTML={{ __html: eff.html }}
                      className="flex items-center justify-center w-full"
                    />
                  </div>

                  {/* Description details */}
                  <div className="flex flex-col gap-1 text-left px-1">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-bold text-white tracking-wide uppercase">{eff.title}</h3>
                      <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-widest bg-zinc-900 border border-white/5 px-1.5 py-0.5 rounded">
                        {eff.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-relaxed font-medium mt-1 min-h-[32px]">
                      {eff.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {eff.tags.map((tag) => (
                        <span key={tag} className="text-[9px] font-mono text-zinc-600 bg-white/[0.01] px-1 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-white/5 pt-3 items-center">
                    <button
                      onClick={() => {
                        setActiveInspectTab("html")
                        setInspectingEffect(eff)
                      }}
                      className="flex-1 h-9 rounded-lg bg-zinc-900 border border-white/5 text-[10px] font-bold text-zinc-300 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      Inspect Code
                    </button>
                    
                    <button
                      onClick={() => {
                        const isInCart = hasItem(eff.id)
                        if (isInCart) {
                          removeItem(eff.id)
                        } else {
                          addItem({
                            id: eff.id,
                            title: eff.title,
                            category: "CSS Effects",
                            description: eff.description || "",
                            code: `/* HTML */\n${eff.html}\n\n/* CSS */\n${eff.css}`,
                            source: "css"
                          })
                        }
                      }}
                      className={cn(
                        "h-9 w-9 rounded-lg border flex items-center justify-center transition-all shrink-0 cursor-pointer",
                        hasItem(eff.id)
                          ? "bg-cyan-950/80 text-cyan-400 border-cyan-800/40 hover:bg-cyan-900/50 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                          : "bg-zinc-900 border-white/5 text-zinc-400 hover:text-white hover:bg-white/5"
                      )}
                      title={hasItem(eff.id) ? "Remove from AI Prompt Cart" : "Add to AI Prompt Cart"}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </button>

                    <CopyMenu effect={eff} variant="compact" />
                  </div>

                </div>
              ))}

              {filteredEffects.length === 0 && (
                <div className="col-span-full py-16 text-center text-xs text-zinc-600 uppercase font-mono tracking-widest">
                  No match found for "{searchQuery}"
                </div>
              )}
            </div>
            
          </main>
        </div>
      </div>

      {/* Code Inspector Side Panel Drawer (React portal modal simulation) */}
      {inspectingEffect && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop Overlay */}
          <div
            onClick={() => setInspectingEffect(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer container */}
          <div className="relative w-full max-w-lg h-full bg-[#08080a] border-l border-white/10 z-10 shadow-2xl flex flex-col p-6 gap-6">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                  Source Inspector
                </span>
                <h2 className="text-lg font-black text-white uppercase mt-0.5 tracking-tight">
                  {inspectingEffect.title}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <CopyMenu effect={inspectingEffect} />
                <button
                  onClick={() => setInspectingEffect(null)}
                  className="p-1.5 rounded-lg bg-zinc-900 border border-white/5 text-zinc-400 hover:text-white transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Display stage inside code view */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-left">Live Preview</span>
              <div className={cn(
                "w-full h-24 rounded-xl flex items-center justify-center border border-white/5 relative overflow-hidden",
                inspectingEffect.stageClassName || "bg-zinc-950/50"
              )}>
                <div dangerouslySetInnerHTML={{ __html: inspectingEffect.html }} />
              </div>
            </div>

            {/* Code Tabs */}
            <div className="flex-1 flex flex-col gap-4">
              <div className="flex border-b border-white/5">
                {[
                  { id: "html", label: "HTML Structure" },
                  { id: "css", label: "CSS Animation Styles" },
                ].map((tb) => {
                  const isSelected = activeInspectTab === tb.id
                  return (
                    <button
                      key={tb.id}
                      onClick={() => setActiveInspectTab(tb.id as any)}
                      className={cn(
                        "px-4 py-2.5 border-b-2 text-xs font-bold uppercase tracking-wider transition-all",
                        isSelected
                          ? "border-[var(--accent-rose)] text-[var(--accent-rose)]"
                          : "border-transparent text-zinc-500 hover:text-zinc-300"
                      )}
                    >
                      {tb.label}
                    </button>
                  )
                })}
              </div>

              {/* Code Container */}
              <div className="flex-1 rounded-xl border border-white/5 bg-[#0a0a0c] overflow-hidden flex flex-col min-h-[220px]">
                <div className="flex justify-between items-center bg-[#0d0d10] px-4 py-2 border-b border-white/5 text-[10px] font-mono text-zinc-500">
                  <span>{activeInspectTab === "html" ? "snippet.html" : "styles.css"}</span>
                  <button
                    onClick={() => copyToClipboard(
                      activeInspectTab === "html" ? inspectingEffect.html : inspectingEffect.css,
                      "drawer"
                    )}
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    {copiedState === "drawer" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedState === "drawer" ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="flex-1 overflow-auto max-h-[380px]">
                  <CodeBlock
                    code={activeInspectTab === "html" ? inspectingEffect.html : inspectingEffect.css}
                    className="border-none"
                  />
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}
