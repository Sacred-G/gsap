'use client'

import { useMemo, useState } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"

interface Token {
  type: "comment" | "string" | "number" | "keyword" | "fn" | "plain"
  value: string
}

const KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while",
  "import", "from", "export", "default", "new", "class", "extends", "await",
  "async", "true", "false", "null", "undefined", "this", "typeof", "in", "of",
])

// Tokenizer: comments, strings (template/plain), numbers, function calls, keywords.
function tokenize(code: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  const n = code.length

  const pushPlain = (s: string) => {
    if (s) tokens.push({ type: "plain", value: s })
  }

  while (i < n) {
    const ch = code[i]
    const two = code.slice(i, i + 2)

    // Line comment
    if (two === "//") {
      let j = code.indexOf("\n", i)
      if (j === -1) j = n
      tokens.push({ type: "comment", value: code.slice(i, j) })
      i = j
      continue
    }
    // Block comment
    if (two === "/*") {
      let j = code.indexOf("*/", i + 2)
      if (j === -1) j = n
      else j += 2
      tokens.push({ type: "comment", value: code.slice(i, j) })
      i = j
      continue
    }
    // Template / string
    if (ch === "`" || ch === '"' || ch === "'") {
      const quote = ch
      let j = i + 1
      while (j < n) {
        if (code[j] === "\\") {
          j += 2
          continue
        }
        if (code[j] === quote) {
          j++
          break
        }
        j++
      }
      tokens.push({ type: "string", value: code.slice(i, j) })
      i = j
      continue
    }
    // Number
    if (/[0-9]/.test(ch) || (ch === "-" && /[0-9]/.test(code[i + 1] || ""))) {
      let j = i + 1
      while (j < n && /[0-9.]/.test(code[j])) j++
      tokens.push({ type: "number", value: code.slice(i, j) })
      i = j
      continue
    }
    // Identifier (keyword / fn / plain)
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1
      while (j < n && /[A-Za-z0-9_$]/.test(code[j])) j++
      const word = code.slice(i, j)
      // Look ahead for '(' => function call
      let k = j
      while (k < n && code[k] === " ") k++
      if (KEYWORDS.has(word)) {
        tokens.push({ type: "keyword", value: word })
      } else if (code[k] === "(") {
        tokens.push({ type: "fn", value: word })
      } else {
        tokens.push({ type: "plain", value: word })
      }
      i = j
      continue
    }
    // Default: collect a run of non-identifier chars as plain
    let j = i + 1
    while (j < n && !/[A-Za-z0-9_$"'`]/.test(code[j]) && code.slice(j, j + 2) !== "//" && code.slice(j, j + 2) !== "/*") {
      j++
    }
    pushPlain(code.slice(i, j))
    i = j
  }

  return tokens
}

const TOKEN_CLASS: Record<Token["type"], string> = {
  comment: "text-muted-foreground/60 italic",
  string: "text-[var(--accent-amber)]",
  number: "text-[var(--accent-rose)]",
  keyword: "text-[var(--accent-violet)] font-medium",
  fn: "text-[var(--accent-emerald)]",
  plain: "text-foreground/85",
}

export function CodeBlock({ code, className }: { code: string; className?: string }) {
  const [copied, setCopied] = useState(false)
  const tokens = useMemo(() => tokenize(code), [code])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const ta = document.createElement("textarea")
      ta.value = code
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand("copy")
      } catch {
        /* noop */
      }
      document.body.removeChild(ta)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className={cn("group relative", className)}>
      <div className="flex items-center justify-between border-b border-border/60 bg-muted/40 px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-rose)]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-amber)]/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-emerald)]/70" />
          <span className="ml-2 font-mono text-[11px] text-muted-foreground">gsap.js</span>
        </div>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--accent-emerald)]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="scrollbar-thin overflow-x-auto bg-muted/20 p-4 text-[12.5px] leading-relaxed">
        <code className="font-mono">
          {tokens.map((t, idx) => (
            <span key={idx} className={TOKEN_CLASS[t.type]}>
              {t.value}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
