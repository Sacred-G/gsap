'use client'

import { useState } from "react"
import { RotateCw, Code2, Code as CodeIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Effect } from "@/lib/effects"
import { CATEGORY_ACCENT } from "@/lib/effects"
import { DEMO_MAP } from "./demos"
import { CodeBlock } from "./code-block"

const ACCENT_RING: Record<string, string> = {
  emerald: "ring-[var(--accent-emerald)]/40 hover:ring-[var(--accent-emerald)]/70",
  amber: "ring-[var(--accent-amber)]/40 hover:ring-[var(--accent-amber)]/70",
  rose: "ring-[var(--accent-rose)]/40 hover:ring-[var(--accent-rose)]/70",
  violet: "ring-[var(--accent-violet)]/40 hover:ring-[var(--accent-violet)]/70",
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

export function EffectCard({ effect }: { effect: Effect }) {
  const [trigger, setTrigger] = useState(0)
  const [codeOpen, setCodeOpen] = useState(false)

  const Demo = DEMO_MAP[effect.id]
  const accent = CATEGORY_ACCENT[effect.category]
  const difficultyLevel = effect.difficulty === "Easy" ? 1 : effect.difficulty === "Medium" ? 2 : 3

  const replay = () => setTrigger((t) => t + 1)

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ring-1 ring-transparent",
        ACCENT_RING[accent]
      )}
    >
      {/* Preview */}
      <div className="relative h-52 w-full overflow-hidden border-b border-border/60 sm:h-56">
        {Demo ? <Demo trigger={trigger} /> : null}
        {/* Top-left category badge */}
        <div className="pointer-events-none absolute left-3 top-3 z-10">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur-sm",
              ACCENT_BG[accent]
            )}
          >
            {effect.category}
          </span>
        </div>
        {/* Top-right replay button */}
        <button
          onClick={replay}
          className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-background/70 text-foreground backdrop-blur-sm transition-all hover:scale-110 hover:bg-background"
          aria-label="Replay animation"
          title="Replay"
        >
          <RotateCw className="h-4 w-4" />
        </button>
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
                  i < difficultyLevel ? ACCENT_TEXT[accent].replace("text-", "bg-") : "bg-muted-foreground/30"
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
              className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-2 border-t border-border/60 pt-3">
          <button
            onClick={replay}
            className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition-colors hover:bg-secondary/70"
          >
            <RotateCw className="h-3.5 w-3.5" />
            Replay
          </button>
          <button
            onClick={() => setCodeOpen((o) => !o)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              codeOpen
                ? "bg-foreground text-background"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
            )}
          >
            {codeOpen ? <Code2 className="h-3.5 w-3.5" /> : <CodeIcon className="h-3.5 w-3.5" />}
            {codeOpen ? "Hide code" : "View code"}
          </button>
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
