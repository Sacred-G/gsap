'use client'

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { RotateCw, Maximize2, Share2, Check, ChevronLeft, ChevronRight, Sparkles, Wand2, Monitor, Smartphone } from "lucide-react"
import Link from "next/link"
import type { Effect } from "@/lib/effects"
import { usePromptCart } from "@/hooks/use-prompt-cart"
import { CATEGORY_ACCENT } from "@/lib/effects"
import { DEMO_MAP } from "./demos"
import { CodeBlock } from "./code-block"
import { StarButton } from "./star-button"
import { cn } from "@/lib/utils"

const ACCENT_BG: Record<string, string> = {
  emerald: "bg-[var(--accent-emerald)]/12 text-[var(--accent-emerald)] border-[var(--accent-emerald)]/25",
  amber: "bg-[var(--accent-amber)]/12 text-[var(--accent-amber)] border-[var(--accent-amber)]/25",
  rose: "bg-[var(--accent-rose)]/12 text-[var(--accent-rose)] border-[var(--accent-rose)]/25",
  violet: "bg-[var(--accent-violet)]/12 text-[var(--accent-violet)] border-[var(--accent-violet)]/25",
}

const ACCENT_TEXT: Record<string, string> = {
  emerald: "text-[var(--accent-emerald)]",
  amber: "text-[var(--accent-amber)]",
  rose: "text-[var(--accent-rose)]",
  violet: "text-[var(--accent-violet)]",
}

const ACCENT_DOT: Record<string, string> = {
  emerald: "bg-[var(--accent-emerald)]",
  amber: "bg-[var(--accent-amber)]",
  rose: "bg-[var(--accent-rose)]",
  violet: "bg-[var(--accent-violet)]",
}

const DIFFICULTY_LEVEL: Record<string, number> = { Easy: 1, Medium: 2, Hard: 3 }

interface Props {
  effect: Effect | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate?: (direction: "prev" | "next") => void
  hasPrev?: boolean
  hasNext?: boolean
}

export function EffectDetailModal({ effect, open, onOpenChange, onNavigate, hasPrev = true, hasNext = true }: Props) {
  const [trigger, setTrigger] = useState(0)
  const [shared, setShared] = useState(false)
  const [codeTab, setCodeTab] = useState<"gsap" | "framer" | "css">("gsap")
  const [isMobileView, setIsMobileView] = useState(false)
  const { addItem, removeItem, hasItem } = usePromptCart()
  
  const isInCart = effect ? hasItem(effect.id) : false

  const toggleCart = () => {
    if (!effect) return
    if (isInCart) {
      removeItem(effect.id)
    } else {
      addItem({
        id: effect.id,
        title: effect.title,
        category: effect.category,
        description: effect.description,
        code: codeTab === "framer" && effect.framerCode 
          ? effect.framerCode 
          : codeTab === "css" && effect.cssCode 
          ? effect.cssCode 
          : effect.code,
        source: codeTab === "framer" ? "motion" : codeTab === "css" ? "css" : "gsap"
      })
    }
  }

  const [prevEffectId, setPrevEffectId] = useState<string | undefined>(effect?.id)
  const [prevOpen, setPrevOpen] = useState<boolean>(open)

  if (effect?.id !== prevEffectId || open !== prevOpen) {
    setPrevEffectId(effect?.id)
    setPrevOpen(open)
    if (open) {
      setCodeTab("gsap")
      setIsMobileView(false)
    }
  }

  // Keyboard navigation: ← / → to move between effects.
  useEffect(() => {
    if (!open || !onNavigate) return
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      if (e.key === "ArrowLeft" && hasPrev) {
        e.preventDefault()
        onNavigate("prev")
      } else if (e.key === "ArrowRight" && hasNext) {
        e.preventDefault()
        onNavigate("next")
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onNavigate, hasPrev, hasNext])

  if (!effect) {
    return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="sr-only" /></Dialog>
  }

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#effect=${effect.id}`
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // ignore — still update the hash below
    }
    if (window.location.hash !== `#effect=${effect.id}`) {
      window.history.replaceState(null, "", `#effect=${effect.id}`)
    }
    setShared(true)
    setTimeout(() => setShared(false), 1800)
  }

  const Demo = DEMO_MAP[effect.id]
  const accent = CATEGORY_ACCENT[effect.category]
  const level = DIFFICULTY_LEVEL[effect.difficulty]

  const remixPrompt = `Remix the "${effect.title}" GSAP effect (${effect.category} category). Here is the original implementation:\n\n\`\`\`javascript\n${effect.code}\n\`\`\`\n\nImprove it: make the visuals more premium, the motion more polished, and the code production-ready. Keep it as a self-contained React component using GSAP.`
  const remixHref = `/chat?mode=artifact&prompt=${encodeURIComponent(remixPrompt)}&autoSend=true`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="scrollbar-thin max-h-[92vh] max-w-3xl overflow-y-auto border-border bg-card p-0 sm:rounded-3xl">
        {/* Big live preview */}
        <div className="relative h-64 w-full overflow-hidden rounded-t-3xl border-b border-border/60 sm:h-80">
          <div className="absolute inset-0 flex items-center justify-center bg-muted/10">
            <div
              className={cn(
                "h-full w-full transition-all duration-300 relative",
                isMobileView
                  ? "max-w-[375px] border-x border-border bg-background shadow-[0_0_40px_rgba(0,0,0,0.3)]"
                  : "max-w-full"
              )}
            >
              {Demo ? <Demo trigger={trigger} /> : null}
              {isMobileView && (
                <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex justify-center">
                  <div className="h-1.5 w-24 rounded-full bg-foreground/20" />
                </div>
              )}
            </div>
          </div>
          <div className="absolute right-3 top-3 z-30 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsMobileView((v) => !v)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-background/80 text-foreground backdrop-blur-sm transition-all hover:scale-110 hover:bg-background"
              title={isMobileView ? "Switch to Desktop view" : "Switch to Mobile view"}
              aria-label={isMobileView ? "Desktop view" : "Mobile view"}
            >
              {isMobileView ? (
                <Monitor className="h-4 w-4" />
              ) : (
                <Smartphone className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={toggleCart}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-sm transition-all hover:scale-105",
                isInCart
                  ? "bg-cyan-950/80 text-cyan-400 border-cyan-800/40 hover:bg-cyan-900/50"
                  : "border-border/60 bg-background/80 text-foreground hover:bg-background"
              )}
              title={isInCart ? "Remove from AI Prompt Cart" : "Add to AI Prompt Cart"}
            >
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              {isInCart ? "In Prompt" : "Add Prompt"}
            </button>
            <button
              type="button"
              onClick={() => setTrigger((t) => t + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur-sm transition-all hover:scale-105 hover:bg-background"
              aria-label="Replay animation"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Replay
            </button>
            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur-sm transition-all hover:scale-105 hover:bg-background"
              aria-label="Copy share link"
              title="Copy share link"
            >
              {shared ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </>
              )}
            </button>
            <Link
              href={remixHref}
              title="Remix this effect in the AI Copilot"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/15 px-3 py-1.5 text-xs font-bold text-[var(--accent-cyan)] backdrop-blur-sm transition-all hover:scale-105 hover:bg-[var(--accent-cyan)]/25"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Remix
            </Link>
          </div>
          <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur-sm",
                ACCENT_BG[accent]
              )}
            >
              {effect.category}
            </span>
          </div>
          <StarButton
            id={effect.id}
            size="md"
            withLabel
            className="absolute bottom-3 right-3 z-10 border border-border/60 bg-background/80 backdrop-blur-sm"
          />
          {/* Prev / Next nav buttons */}
          {onNavigate && (
            <>
              <button
                type="button"
                onClick={() => hasPrev && onNavigate("prev")}
                disabled={!hasPrev}
                aria-label="Previous effect"
                title="Previous (←)"
                className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-background/80 text-foreground backdrop-blur-sm transition-all hover:scale-110 hover:bg-background disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => hasNext && onNavigate("next")}
                disabled={!hasNext}
                aria-label="Next effect"
                title="Next (→)"
                className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-background/80 text-foreground backdrop-blur-sm transition-all hover:scale-110 hover:bg-background disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <DialogHeader className="px-6 pt-5">
          <div className="flex items-start justify-between gap-4 pr-8">
            <DialogTitle className="text-2xl font-black tracking-tight">
              {effect.title}
            </DialogTitle>
            <code className={cn("shrink-0 font-mono text-[11px]", ACCENT_TEXT[accent])}>
              #{effect.id.split("-")[0]}
            </code>
          </div>
          <DialogDescription className="text-[13.5px] leading-relaxed text-muted-foreground">
            {effect.description}
          </DialogDescription>
        </DialogHeader>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-3 px-6 pt-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Difficulty</span>
            <div className="flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    i < level ? ACCENT_DOT[accent] : "bg-muted-foreground/30"
                  )}
                />
              ))}
            </div>
            <span className={cn("text-[11px] font-semibold", ACCENT_TEXT[accent])}>
              {effect.difficulty}
            </span>
          </div>
          <span className="h-3 w-px bg-border" />
          <div className="flex flex-wrap items-center gap-1.5">
            {effect.tags.map((t) => (
              <span
                key={t}
                className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Code */}
        <div className="px-6 pb-6 pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Maximize2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {codeTab === "gsap" ? "GSAP code" : codeTab === "framer" ? "Framer Motion code" : "CSS code"}
              </span>
            </div>

            {/* Framework switcher tabs */}
            {(effect.framerCode || effect.cssCode) && (
              <div className="inline-flex h-8 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground">
                <button
                  type="button"
                  onClick={() => setCodeTab("gsap")}
                  className={cn(
                    "inline-flex items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold transition-all",
                    codeTab === "gsap" ? "bg-background text-foreground shadow-sm" : "hover:text-foreground"
                  )}
                >
                  GSAP
                </button>
                {effect.framerCode && (
                  <button
                    type="button"
                    onClick={() => setCodeTab("framer")}
                    className={cn(
                      "inline-flex items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold transition-all",
                      codeTab === "framer" ? "bg-background text-foreground shadow-sm" : "hover:text-foreground"
                    )}
                  >
                    Framer Motion
                  </button>
                )}
                {effect.cssCode && (
                  <button
                    type="button"
                    onClick={() => setCodeTab("css")}
                    className={cn(
                      "inline-flex items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold transition-all",
                      codeTab === "css" ? "bg-background text-foreground shadow-sm" : "hover:text-foreground"
                    )}
                  >
                    CSS
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-border">
            <CodeBlock
              code={
                codeTab === "framer" && effect.framerCode
                  ? effect.framerCode
                  : codeTab === "css" && effect.cssCode
                  ? effect.cssCode
                  : effect.code
              }
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
