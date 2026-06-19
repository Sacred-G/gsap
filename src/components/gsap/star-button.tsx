'use client'

import { Star } from "lucide-react"
import { useFavorites } from "@/hooks/use-favorites"
import { cn } from "@/lib/utils"

interface StarButtonProps {
  id: string
  size?: "sm" | "md"
  className?: string
  /** Show a small label next to the icon. */
  withLabel?: boolean
}

export function StarButton({ id, size = "sm", className, withLabel }: StarButtonProps) {
  const { has, toggle } = useFavorites()
  const active = has(id)
  const icon = size === "sm" ? "h-4 w-4" : "h-5 w-5"

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        e.preventDefault()
        toggle(id)
      }}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={active}
      title={active ? "Remove from favorites" : "Add to favorites"}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-full transition-all hover:scale-110 active:scale-95",
        size === "sm" ? "h-8 w-8" : "h-9 px-3",
        className
      )}
    >
      <Star
        className={cn(
          icon,
          "transition-colors",
          active
            ? "fill-[var(--accent-amber)] text-[var(--accent-amber)] drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]"
            : "text-muted-foreground hover:text-[var(--accent-amber)]"
        )}
      />
      {withLabel && (
        <span className={cn("text-xs font-semibold", active ? "text-[var(--accent-amber)]" : "text-muted-foreground")}>
          {active ? "Saved" : "Save"}
        </span>
      )}
    </button>
  )
}
