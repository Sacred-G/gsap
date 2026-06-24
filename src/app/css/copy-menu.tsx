"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  Copy,
  FileCode,
  Code2,
  Atom,
  Wind,
  Boxes,
  Component,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CssEffect } from "@/lib/csseffects";
import { FORMATS, generateCode, type CodeFormat } from "@/lib/code-generators";
import { useCopyHistory } from "@/components/css-effects/copy-history";

const FORMAT_ICONS: Record<CodeFormat, React.ElementType> = {
  css: Code2,
  html: FileCode,
  react: Atom,
  vue: Component,
  svelte: Wind,
  astro: Atom,
  lit: Boxes,
  qwik: Atom,
  solid: Atom,
  alpine: Component,
  tailwind: Wind,
  module: Boxes,
  file: FileText,
};

interface CopyMenuProps {
  effect: CssEffect;
  variant?: "default" | "compact";
  label?: string;
}

/**
 * Unified copy menu: CSS, HTML, React component, Tailwind translation,
 * CSS Module, or self-contained HTML file. Wraps all "copy" actions
 * into one dropdown so the card action row stays tidy.
 */
export function CopyMenu({
  effect,
  variant = "default",
  label = "Copy",
}: CopyMenuProps) {
  const [copiedFormat, setCopiedFormat] = React.useState<CodeFormat | null>(null);
  const { push: pushHistory } = useCopyHistory();

  const handleCopy = React.useCallback(
    async (format: CodeFormat) => {
      const text = generateCode(effect, format);
      try {
        await navigator.clipboard.writeText(text);
        setCopiedFormat(format);
        // Record into copy history (most-recent-first, deduped)
        const meta = FORMATS.find((f) => f.key === format);
        pushHistory({
          effectId: effect.id,
          effectTitle: effect.title,
          category: effect.category,
          format,
          formatLabel: meta?.label ?? format,
          language: meta?.language ?? "txt",
          code: text,
        });
        toast.success(`Copied as ${meta?.label ?? format}`, {
          description: effect.title,
          duration: 1800,
        });
        setTimeout(() => setCopiedFormat(null), 1800);
      } catch {
        toast.error("Couldn't copy — please copy manually.");
      }
    },
    [effect, pushHistory],
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="sm"
          className={cn(
            "gap-1.5 rounded-lg font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            variant === "default"
              ? "flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 hover:shadow-md hover:shadow-violet-500/30 focus-visible:ring-violet-500"
              : "border border-border/60 bg-card/50 hover:bg-card",
            copiedFormat && "bg-emerald-600 hover:bg-emerald-600",
          )}
          aria-label="Copy code menu"
        >
          {copiedFormat ? (
            <>
              <Check className="h-3.5 w-3.5" />
              {variant === "default" ? "Copied" : null}
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              {variant === "default" ? <span>{label}</span> : null}
              <ChevronDown className="h-3 w-3 opacity-70" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Copy as…</span>
          <span className="text-[10px] font-normal text-muted-foreground">
            {effect.title}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {FORMATS.map((f) => {
          const Icon = FORMAT_ICONS[f.key];
          const copied = copiedFormat === f.key;
          return (
            <DropdownMenuItem
              key={f.key}
              onClick={() => handleCopy(f.key)}
              className="gap-2.5 py-2"
            >
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-md border",
                  copied
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600"
                    : "border-border/60 bg-muted/40 text-muted-foreground",
                )}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium">{f.label}</span>
                <span className="truncate text-[11px] text-muted-foreground">
                  {f.description}
                </span>
              </div>
              <span className="ml-auto font-mono text-[10px] uppercase text-muted-foreground">
                {f.language}
              </span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
