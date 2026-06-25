'use client'

import { useState } from "react"
import { RotateCw, Code2, Code as CodeIcon, Maximize2, Sparkles, Wand2 } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import type { Effect } from "@/lib/effects"
import { usePromptCart } from "@/hooks/use-prompt-cart"
import { CATEGORY_ACCENT } from "@/lib/effects"
import { DEMO_MAP } from "./demos"
import { CodeBlock } from "./code-block"
import { StarButton } from "./star-button"

const ACCENT_RING: Record<string, string> = {
  emerald: "ring-[var(--accent-emerald)]/40 hover:ring-[var(--accent-emerald)]/70",
  amber: "ring-[var(--accent-amber)]/40 hover:ring-[var(--accent-amber)]/70",
  rose: "ring-[var(--accent-rose)]/40 hover:ring-[var(--accent-rose)]/70",
  violet: "ring-[var(--accent-violet)]/40 hover:ring-[var(--accent-violet)]/70",
}

const ACCENT_GLOW: Record<string, string> = {
  emerald: "hover:shadow-[0_24px_60px_-18px_rgba(16,185,129,0.45)]",
  amber: "hover:shadow-[0_24px_60px_-18px_rgba(245,158,11,0.45)]",
  rose: "hover:shadow-[0_24px_60px_-18px_rgba(244,63,94,0.45)]",
  violet: "hover:shadow-[0_24px_60px_-18px_rgba(124,58,237,0.45)]",
}

const ACCENT_TEXT: Record<string, string> = {
  emerald: "text-[var(--accent-emerald)]",
  amber: "text-[var(--accent-amber)]",
  rose: "text-[var(--accent-rose)]",
  violet: "text-[var(--accent-violet)]",
}

const ACCENT_BG: Record<string, string> = {
  emerald: "bg-[var(--accent-emerald)]/12 text-[var(--accent-emerald)] border-[var(--accent-emerald)]/25",
  amber: "bg-[var(--accent-amber)]/12 text-[var(--accent-amber)] border-[var(--accent-amber)]/25",
  rose: "bg-[var(--accent-rose)]/12 text-[var(--accent-rose)] border-[var(--accent-rose)]/25",
  violet: "bg-[var(--accent-violet)]/12 text-[var(--accent-violet)] border-[var(--accent-violet)]/25",
}

const ACCENT_DOT: Record<string, string> = {
  emerald: "bg-[var(--accent-emerald)]",
  amber: "bg-[var(--accent-amber)]",
  rose: "bg-[var(--accent-rose)]",
  violet: "bg-[var(--accent-violet)]",
}

interface EffectCardProps {
  effect: Effect
  onOpen?: (effect: Effect) => void
}

export function EffectCard({ effect, onOpen }: EffectCardProps) {
  const [trigger, setTrigger] = useState(0)
  const [codeOpen, setCodeOpen] = useState(false)
  const { addItem, removeItem, hasItem } = usePromptCart()
  
  const isInCart = hasItem(effect.id)
  
  const toggleCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isInCart) {
      removeItem(effect.id)
    } else {
      addItem({
        id: effect.id,
        title: effect.title,
        category: effect.category,
        description: effect.description,
        code: effect.code,
        source: "gsap"
      })
    }
  }

  const Demo = DEMO_MAP[effect.id]
  const accent = CATEGORY_ACCENT[effect.category]
  const difficultyLevel = effect.difficulty === "Easy" ? 1 : effect.difficulty === "Medium" ? 2 : 3

  const remixPrompt = `Remix the "${effect.title}" GSAP effect (${effect.category} category). Here is the original implementation:\n\n\`\`\`javascript\n${effect.code}\n\`\`\`\n\nImprove it: make the visuals more premium, the motion more polished, and the code production-ready. Keep it as a self-contained React component using GSAP.`
  const remixHref = `/chat?mode=artifact&prompt=${encodeURIComponent(remixPrompt)}&autoSend=true`

  const replay = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    setTrigger((t) => t + 1)
  }

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[1.65rem] border border-border/70 bg-card/80 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 ring-1 ring-transparent hover:border-foreground/15",
        ACCENT_RING[accent],
        ACCENT_GLOW[accent]
      )}
    >
      {/* Preview */}
      <div className="relative h-52 w-full overflow-hidden border-b border-border/60 bg-background/60 sm:h-56">
        {Demo ? <Demo trigger={trigger} /> : null}

        {/* Click-to-expand overlay (sits below the control buttons) */}
        {onOpen && (
          <button
            type="button"
            onClick={() => onOpen(effect)}
            aria-label={`Open ${effect.title} in fullscreen`}
            className="absolute inset-0 z-[5] flex items-end justify-center bg-gradient-to-t from-background/45 via-transparent to-transparent pb-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-visible:opacity-100"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/85 px-3 py-1.5 text-[11px] font-semibold text-foreground backdrop-blur-sm shadow-lg">
              <Maximize2 className="h-3 w-3" />
              Expand
            </span>
          </button>
        )}

        {/* Top-left badges */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur-sm",
              ACCENT_BG[accent]
            )}
          >
            {effect.category}
          </span>
          {effect.isNew && (
            <span className="inline-flex items-center gap-0.5 rounded-full border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/20 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-[var(--accent-amber)] backdrop-blur-sm">
              <span className="h-1 w-1 animate-pulse rounded-full bg-[var(--accent-amber)]" />
              New
            </span>
          )}
        </div>

        {/* Top-right controls */}
        <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5">
          <StarButton
            id={effect.id}
            className="border border-border/70 bg-background/75 shadow-sm backdrop-blur-xl hover:bg-background"
          />
          <button
            type="button"
            onClick={replay}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/75 text-foreground shadow-sm backdrop-blur-xl transition-all hover:scale-110 hover:bg-background"
            aria-label="Replay animation"
            title="Replay"
          >
            <RotateCw className="h-4 w-4" />
          </button>
        </div>

        {/* Difficulty dots bottom-left */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-1.5">
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {effect.difficulty}
          </span>
          <div className="flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  i < difficultyLevel ? ACCENT_DOT[accent] : "bg-muted-foreground/30"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold tracking-tight text-foreground">{effect.title}</h3>
          <code className={cn("shrink-0 font-mono text-[10px]", ACCENT_TEXT[accent])}>
            #{effect.id.split("-")[0]}
          </code>
        </div>
        <p className="text-[13px] leading-relaxed text-muted-foreground">{effect.description}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {effect.tags.map((t) => (
            <span
              key={t}
              className="rounded-md border border-border/60 bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
          <button
            type="button"
            onClick={replay}
            className="inline-flex items-center gap-1.5 rounded-xl bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-secondary/70"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setCodeOpen((o) => !o)
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
              codeOpen
                ? "bg-foreground text-background"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
            )}
          >
            {codeOpen ? <Code2 className="h-3.5 w-3.5" /> : <CodeIcon className="h-3.5 w-3.5" />}
            {codeOpen ? "Hide code" : "View code"}
          </button>
          <button
            type="button"
            onClick={toggleCart}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-200",
              isInCart
                ? "bg-cyan-950/80 text-cyan-400 border border-cyan-800/40 hover:bg-cyan-900/50"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isInCart ? "In Prompt" : "Add Prompt"}
          </button>
          {onOpen && (
            <button
              type="button"
              onClick={() => onOpen(effect)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Details
            </button>
          )}
          <Link
            href={remixHref}
            onClick={(e) => e.stopPropagation()}
            title="Remix this effect in the AI Copilot"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-cyan)]/15 px-3 py-1.5 text-xs font-bold text-[var(--accent-cyan)] transition-colors hover:bg-[var(--accent-cyan)]/25 border border-[var(--accent-cyan)]/30"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Remix
          </Link>
        </div>

        {/* Code panel */}
        {codeOpen && (
          <div className="-mx-5 -mb-5 mt-1 overflow-hidden rounded-b-2xl border-t border-border/60">
            <CodeBlock code={effect.code} />
          </div>
        )}
      </div>
    </div>
  )
}
