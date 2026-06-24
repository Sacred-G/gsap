'use client'

import { useState, useMemo, type ComponentType } from "react"
import Link from "next/link"
import { Search, ChevronRight, Sparkles, Code2, Play, Copy, Check, ArrowLeft, Zap, Blocks, Settings, Activity, Plus, Minus } from "lucide-react"
import { usePromptCart } from "@/hooks/use-prompt-cart"
import { registry } from "@/lib/registry"
import { previews } from "@/components/previews"
import { CodeBlock } from "@/components/gsap/code-block"
import { cn } from "@/lib/utils"
import { SpringProvider } from "@/lib/spring-context"

interface NormalExample {
  slug: string
  name: string
  description?: string
  file: string
  previewKey: string
  previewFile?: string
}

function getExamples(comp: any, categorySlug: string): NormalExample[] {
  if (comp.examples && comp.examples.length > 0) {
    return comp.examples.map((ex: any) => ({
      slug: ex.slug,
      name: ex.name,
      description: ex.description,
      file: ex.file,
      previewKey: ex.previewKey,
      previewFile: ex.previewFile,
    }))
  }
  return [
    {
      slug: comp.slug,
      name: comp.name,
      description: comp.description,
      file: comp.file,
      previewKey: `${categorySlug}/${comp.slug}`,
      previewFile: `components/previews/${categorySlug}/${comp.slug}.preview.tsx`,
    }
  ]
}

interface MotionClientPageProps {
  codeMap: Record<string, string>
}

export function MotionClientPage({ codeMap }: MotionClientPageProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategorySlug, setActiveCategorySlug] = useState("motion")
  const [activeComponentSlug, setActiveComponentSlug] = useState("dynamic-island")
  const [activeVariantSlug, setActiveVariantSlug] = useState("default")
  const [activeTab, setActiveTab] = useState<"preview" | "code" | "preview-code">("preview")
  const [activeCodeTab, setActiveCodeTab] = useState<"component" | "preview" | string>("component")
  
  const { addItem, removeItem, hasItem } = usePromptCart()

  // Physics settings
  const [stiffness, setStiffness] = useState(170)
  const [damping, setDamping] = useState(15)
  const [mass, setMass] = useState(1.2)
  const [isCustomPhysicsActive, setIsCustomPhysicsActive] = useState(false)

  // Flattened components list for filtering
  const allCategoryComponents = useMemo(() => {
    return registry.flatMap((cat) => 
      cat.components.map((c) => ({
        ...c,
        categoryName: cat.name,
        categorySlug: cat.slug,
      }))
    )
  }, [])

  // Filtered sidebar components
  const filteredComponents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return registry
    
    return registry.map((cat) => {
      const items = cat.components.filter((c) => 
        c.name.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
      )
      return {
        ...cat,
        components: items
      }
    }).filter((cat) => cat.components.length > 0)
  }, [searchQuery])

  // Locate active category & component
  const activeCategory = useMemo(() => {
    return registry.find((c) => c.slug === activeCategorySlug)
  }, [activeCategorySlug])

  const activeComponent = useMemo(() => {
    return activeCategory?.components.find((c) => c.slug === activeComponentSlug)
  }, [activeCategory, activeComponentSlug])

  // Normalize variants/examples
  const activeExamples = useMemo(() => {
    if (!activeComponent) return []
    return getExamples(activeComponent, activeCategorySlug)
  }, [activeComponent, activeCategorySlug])

  // Get active variant
  const activeExample = useMemo(() => {
    if (activeExamples.length === 0) return null
    const found = activeExamples.find((ex) => ex.slug === activeVariantSlug)
    return found || activeExamples[0]
  }, [activeExamples, activeVariantSlug])

  // Get active preview component
  const PreviewComponent = useMemo(() => {
    if (!activeExample) return null
    const key = activeExample.previewKey
    const Comp = previews[key] as ComponentType | undefined
    return Comp || null
  }, [activeExample])

  // Dynamic code options based on active component files
  const codeOptions = useMemo(() => {
    if (!activeComponent || !activeExample) return []

    const list: { label: string; file: string; key: string }[] = []

    // 1. Primary component code
    list.push({
      label: "Component Source",
      file: activeExample.file,
      key: "component"
    })

    // 2. Extra files if any (e.g. nested subfiles)
    if (activeComponent.extraFiles) {
      activeComponent.extraFiles.forEach((file) => {
        const parts = file.split("/")
        const name = parts[parts.length - 1]
        list.push({
          label: name,
          file,
          key: file
        })
      })
    }

    // 3. Usage preview example file
    const previewFile = activeExample.previewFile || `components/previews/${activeCategorySlug}/${activeComponent.slug}.preview.tsx`
    list.push({
      label: "Usage Example",
      file: previewFile,
      key: "preview"
    })

    return list
  }, [activeComponent, activeExample, activeCategorySlug])

  // Find active code block file content
  const activeCodeObj = useMemo(() => {
    const opt = codeOptions.find((o) => o.key === activeCodeTab) || codeOptions[0]
    if (!opt) return null
    return {
      label: opt.label,
      file: opt.file,
      content: codeMap[opt.file] || `// Source code not found for ${opt.file}`
    }
  }, [codeOptions, activeCodeTab, codeMap])

  // Helper to switch component
  const handleSelectComponent = (catSlug: string, compSlug: string) => {
    setActiveCategorySlug(catSlug)
    setActiveComponentSlug(compSlug)
    setActiveVariantSlug("default") // Reset variant
    setActiveCodeTab("component") // Reset code tab
  }

  return (
    <div className="flex min-h-screen bg-[#070708] text-foreground select-none font-sans overflow-x-hidden">
      
      {/* Background Matrix Grid */}
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.05] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:28px_28px]" />

      {/* Main Grid Layout */}
      <div className="relative z-10 flex flex-col w-full">
        
        {/* Navigation Header */}
        <header className="sticky top-0 z-40 border-b border-white/5 bg-[#070708]/85 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-3">
              <a href="/" className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-background transition-transform hover:scale-105 active:scale-95">
                <Zap className="h-5 w-5" />
              </a>
              <div className="flex flex-col leading-none">
                <span className="text-sm font-black tracking-tight uppercase">Motion Primitives</span>
                <span className="text-[10px] text-muted-foreground mt-0.5">shadcn-compatible React builders</span>
              </div>
            </div>
            
            <nav className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-all hover:bg-white/10">
                <ArrowLeft className="h-3.5 w-3.5" />
                Library
              </Link>
              <Link href="/easing" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-amber)]/20 bg-[var(--accent-amber)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-amber)] hover:text-amber-400 transition-all hover:bg-[var(--accent-amber)]/25">
                <Activity className="h-3.5 w-3.5" />
                Easing Lab
              </Link>
              <Link href="/css" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-violet)]/20 bg-[var(--accent-violet)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-violet)] hover:text-violet-400 transition-all hover:bg-[var(--accent-violet)]/25">
                <Blocks className="h-3.5 w-3.5" />
                CSS Effects
              </Link>
              <Link href="/showcase" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-rose)]/20 bg-[var(--accent-rose)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-rose)] hover:text-rose-400 transition-all hover:bg-[var(--accent-rose)]/25">
                Showcase Lab
              </Link>
              <Link href="/playground" className="flex items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/20 bg-[var(--accent-cyan)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--accent-cyan)] hover:text-cyan-450 transition-all hover:bg-[var(--accent-cyan)]/25">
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

        <div className="flex flex-1 flex-col md:flex-row">
          
          {/* Left Sidebar */}
          <aside className="w-full md:w-[280px] shrink-0 border-r border-white/5 bg-[#08080a] flex flex-col p-4 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search components..."
                className="w-full h-10 rounded-xl border border-white/5 bg-zinc-900/50 pl-10 pr-4 text-xs text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-white/20 transition-all"
              />
            </div>

            {/* Components list */}
            <div className="flex-1 overflow-y-auto space-y-5 scrollbar-thin pr-1 max-h-[300px] md:max-h-[calc(100vh-170px)]">
              {filteredComponents.map((category) => (
                <div key={category.slug} className="space-y-1.5">
                  <div className="flex items-center gap-1.5 px-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    {category.slug === "blocks" ? <Blocks className="h-3.5 w-3.5 text-rose-500" /> : <Sparkles className="h-3.5 w-3.5 text-emerald-500" />}
                    {category.name}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {category.components.map((comp) => {
                      const isActive = activeComponentSlug === comp.slug && activeCategorySlug === category.slug
                      return (
                        <button
                          key={comp.slug}
                          onClick={() => handleSelectComponent(category.slug, comp.slug)}
                          className={cn(
                            "flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold tracking-wide transition-all",
                            isActive
                              ? "bg-white/5 text-white border-l-2 border-[var(--accent-rose)] font-bold pl-3.5"
                              : "text-zinc-400 hover:bg-white/[0.02] hover:text-zinc-200"
                          )}
                        >
                          <span>{comp.name}</span>
                          {comp.badge === "new" && (
                            <span className="rounded bg-[var(--accent-rose)]/15 border border-[var(--accent-rose)]/30 px-1.5 py-0.5 text-[8px] font-extrabold uppercase text-[var(--accent-rose)] tracking-widest leading-none">
                              new
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
              
              {filteredComponents.length === 0 && (
                <div className="text-center py-8 text-xs text-zinc-600 uppercase font-mono">
                  No matches found
                </div>
              )}
            </div>
          </aside>

          {/* Right Main Panel */}
          <main className="flex-1 bg-[#09090b] p-6 md:p-8 flex flex-col gap-6 max-h-[calc(100vh-64px)] overflow-y-auto scrollbar-thin">
            
            {activeComponent ? (
              <>
                {/* Header Information */}
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                    <span>{activeCategory?.name}</span>
                    <ChevronRight className="h-3 w-3 text-zinc-600" />
                    <span className="text-zinc-400">{activeComponent.name}</span>
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-2">
                    <div>
                      <h1 className="text-3xl font-black tracking-tight text-white leading-none">
                        {activeComponent.name}
                      </h1>
                      <p className="mt-3 text-sm text-zinc-400 max-w-xl font-medium leading-relaxed">
                        {activeComponent.description}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => {
                        const isInCart = hasItem(activeComponent.slug)
                        if (isInCart) {
                          removeItem(activeComponent.slug)
                        } else {
                          addItem({
                            id: activeComponent.slug,
                            title: activeComponent.name,
                            category: "React Primitives",
                            description: activeComponent.description || "",
                            code: (activeExample ? codeMap[activeExample.file] : "") || codeMap[activeComponent.file] || "",
                            source: "motion"
                          })
                        }
                      }}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 self-start md:self-center cursor-pointer",
                        hasItem(activeComponent.slug)
                          ? "bg-cyan-950/80 text-cyan-400 border border-cyan-800/40 hover:bg-cyan-900/50 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                          : "bg-white/5 border border-white/5 text-zinc-300 hover:text-white hover:bg-white/10"
                      )}
                    >
                      <Sparkles className="h-3.5 w-3.5 animate-pulse text-cyan-400" />
                      {hasItem(activeComponent.slug) ? "In Prompt Cart" : "Add to AI Prompt"}
                    </button>
                  </div>
                </div>

                {/* Variant Options Toggle (Rendered if component has sub-variants) */}
                {activeExamples.length > 1 && (
                  <div className="flex flex-col gap-2 bg-zinc-900/40 border border-white/5 rounded-2xl p-4 max-w-xl">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Select Variant</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {activeExamples.map((ex) => (
                        <button
                          key={ex.slug}
                          onClick={() => {
                            setActiveVariantSlug(ex.slug)
                            setActiveCodeTab("component") // Reset code file tab
                          }}
                          className={cn(
                            "px-3 py-1.5 rounded-xl border text-xs font-bold transition-all",
                            activeVariantSlug === ex.slug
                              ? "bg-white text-black border-white"
                              : "bg-zinc-950 border-white/5 text-zinc-400 hover:text-white"
                          )}
                        >
                          {ex.name}
                        </button>
                      ))}
                    </div>
                    {activeExample?.description && (
                      <p className="text-[11px] text-zinc-500 italic mt-1.5 leading-relaxed font-medium">
                        * {activeExample.description}
                      </p>
                    )}
                  </div>
                )}

                {/* Interactive Sandbox & Code tabs */}
                <div className="flex border-b border-white/5">
                  {[
                    { id: "preview", label: "Interactive Preview", icon: Play },
                    { id: "code", label: "Source Code", icon: Code2 },
                  ].map((tab) => {
                    const Icon = tab.icon
                    const isSelected = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                          "flex items-center gap-2 px-5 py-3 border-b-2 text-xs font-bold tracking-wider uppercase transition-all",
                          isSelected
                            ? "border-[var(--accent-rose)] text-[var(--accent-rose)]"
                            : "border-transparent text-zinc-500 hover:text-zinc-300"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        {tab.label}
                      </button>
                    )
                  })}
                </div>

                {/* Tab content render */}
                <div className="flex-1 flex flex-col min-h-[300px]">
                  {activeTab === "preview" ? (
                    <div className="flex-1 flex flex-col lg:flex-row border border-white/5 rounded-2xl bg-zinc-950/40 relative overflow-hidden">
                      {/* Interactive Target Frame */}
                      <div className="flex-1 flex items-center justify-center p-8 relative min-h-[350px]">
                        
                        {/* Physics Config Toggle Button */}
                        <button
                          onClick={() => setIsCustomPhysicsActive(!isCustomPhysicsActive)}
                          className={cn(
                            "absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all z-20",
                            isCustomPhysicsActive
                              ? "bg-[var(--accent-rose)] text-white border-[var(--accent-rose)]"
                              : "bg-zinc-900 border-white/5 text-zinc-400 hover:text-white"
                          )}
                        >
                          <Settings className="h-3.5 w-3.5" />
                          {isCustomPhysicsActive ? "Physics: Custom" : "Physics Configurator"}
                        </button>

                        <div className={cn(
                          "w-full flex items-center justify-center py-10",
                          activeCategorySlug === "hybrid" ? "max-w-4xl" : "max-w-md"
                        )}>
                          {PreviewComponent ? (
                            <SpringProvider settings={{ stiffness, damping, mass }} active={isCustomPhysicsActive}>
                              <PreviewComponent />
                            </SpringProvider>
                          ) : (
                            <div className="text-zinc-600 text-xs uppercase font-mono tracking-widest">
                              Preview not available
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Physics Slider Panel */}
                      {isCustomPhysicsActive && (
                        <div className="w-full lg:w-[260px] border-t lg:border-t-0 lg:border-l border-white/5 bg-[#08080a] p-5 flex flex-col gap-4 shrink-0 transition-all">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Spring Physics</span>
                            <button
                              onClick={() => {
                                setStiffness(170)
                                setDamping(15)
                                setMass(1.2)
                              }}
                              className="text-[10px] text-zinc-400 hover:text-white transition-colors"
                            >
                              Reset
                            </button>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <div className="flex justify-between text-[11px] text-zinc-400">
                              <span>Stiffness</span>
                              <span className="font-mono text-white text-xs">{stiffness}</span>
                            </div>
                            <input
                              type="range"
                              min="10"
                              max="500"
                              step="5"
                              value={stiffness}
                              onChange={(e) => setStiffness(parseInt(e.target.value))}
                              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent-rose)]"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <div className="flex justify-between text-[11px] text-zinc-400">
                              <span>Damping</span>
                              <span className="font-mono text-white text-xs">{damping}</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="100"
                              step="1"
                              value={damping}
                              onChange={(e) => setDamping(parseInt(e.target.value))}
                              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent-rose)]"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <div className="flex justify-between text-[11px] text-zinc-400">
                              <span>Mass</span>
                              <span className="font-mono text-white text-xs">{mass.toFixed(1)}</span>
                            </div>
                            <input
                              type="range"
                              min="0.1"
                              max="4.0"
                              step="0.1"
                              value={mass}
                              onChange={(e) => setMass(parseFloat(e.target.value))}
                              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--accent-rose)]"
                            />
                          </div>

                          {/* Quick Presets */}
                          <div className="mt-2 flex flex-col gap-1.5">
                            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Presets</span>
                            <div className="grid grid-cols-2 gap-1.5">
                              {[
                                { name: "Default", stiffness: 170, damping: 24, mass: 1.2 },
                                { name: "Snappy", stiffness: 350, damping: 22, mass: 0.8 },
                                { name: "Bouncy", stiffness: 200, damping: 10, mass: 0.8 },
                                { name: "Slow Glide", stiffness: 80, damping: 25, mass: 2.0 },
                              ].map((pr, i) => (
                                <button
                                  key={i}
                                  onClick={() => {
                                    setStiffness(pr.stiffness)
                                    setDamping(pr.damping)
                                    setMass(pr.mass)
                                  }}
                                  className="py-1 rounded bg-zinc-900 border border-white/5 text-[9px] font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all text-center"
                                >
                                  {pr.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col gap-4">
                      {/* File Tabs selector for multi-file components */}
                      {codeOptions.length > 1 && (
                        <div className="flex flex-wrap gap-1.5 border-b border-white/5 pb-2">
                          {codeOptions.map((opt) => (
                            <button
                              key={opt.key}
                              onClick={() => setActiveCodeTab(opt.key)}
                              className={cn(
                                "px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold tracking-wider transition-all",
                                activeCodeTab === opt.key
                                  ? "bg-zinc-800 text-white font-extrabold"
                                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40"
                              )}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Display active code container */}
                      {activeCodeObj && (
                        <div className="rounded-2xl border border-white/5 bg-[#0a0a0c] overflow-hidden flex flex-col">
                          <div className="flex justify-between items-center bg-[#0d0d10] px-4 py-2 border-b border-white/5 text-[10px] font-mono text-zinc-500">
                            <span>{activeCodeObj.file}</span>
                            <span className="text-[var(--accent-rose)] font-bold">REACT TSX</span>
                          </div>
                          
                          {/* Code block content with dynamic parameter overrides */}
                          <CodeBlock
                            code={(() => {
                              let src = activeCodeObj.content
                              if (isCustomPhysicsActive) {
                                src = src.replace(/stiffness:\s*\d+/g, `stiffness: ${stiffness}`)
                                src = src.replace(/damping:\s*\d+/g, `damping: ${damping}`)
                                src = src.replace(/mass:\s*[\d.]+/g, `mass: ${mass}`)
                              }
                              return src
                            })()}
                            className="border-none"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center">
                <Zap className="h-10 w-10 text-zinc-700 animate-pulse" />
                <h3 className="text-lg font-black text-white mt-4 uppercase">Select a component</h3>
                <p className="text-zinc-500 text-xs mt-2 max-w-xs">
                  Pick any primitive or block from the left sidebar to explore its parameters and copy code.
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
