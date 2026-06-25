'use client'

import { useState, useEffect, useRef } from "react"
import { Sparkles, Trash2, X, Clipboard, Check, Activity, MessageSquarePlus, Code2, Wrench } from "lucide-react"
import { usePromptCart, type CartItem } from "@/hooks/use-prompt-cart"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"

export function PromptCartDrawer() {
  const { items, removeItem, clearCart } = usePromptCart()
  const { toast } = useToast()
  const [isOpen, setIsOpen] = useState(false)
  const [target, setTarget] = useState("React/Next.js App Router + Tailwind")
  const [requirements, setRequirements] = useState("")
  const [copied, setCopied] = useState(false)
  const [mode, setMode] = useState<"raw" | "ai">("raw")
  const [aiPrompt, setAiPrompt] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  
  const drawerRef = useRef<HTMLDivElement>(null)

  // Reset AI prompt when cart components change
  useEffect(() => {
    setAiPrompt("")
  }, [items.length])

  const handleEnhanceWithAI = async () => {
    setIsLoading(true)
    setAiPrompt("")
    try {
      const rawPrompt = compilePrompt()
      const messages = [
        {
          role: "system",
          content: "You are a professional frontend architect and prompt engineer. Your task is to take a set of reference source code files (under SELECTED COMPONENTS), the user's TARGET FRAMEWORK, and their CUSTOM MODIFICATIONS. Synthesize them into a highly optimized, extremely detailed developer prompt/brief that a user can give to an AI code builder (like Cursor, v0, Bolt.new, Windsurf, or Lovable) to build a unified custom page featuring these animated layouts. Reason about implementation conflicts (e.g. cleaning up ScrollTrigger or Framer Motion properties) and provide strict instructions on dependency initialization, DOM hierarchy, performance, and accessibility. Do not talk to the user, write the system prompt/brief directly in markdown inside a fenced code block."
        },
        {
          role: "user",
          content: rawPrompt
        }
      ]

      const res = await fetch("/api/glm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, temperature: 0.7 })
      })

      if (!res.ok) {
        throw new Error("API call failed")
      }

      const data = await res.json()
      const reply = data.choices[0]?.message?.content || ""
      setAiPrompt(reply)
    } catch (e: any) {
      console.error(e)
      toast({
        title: "AI Generation Failed",
        description: "Failed to connect to the GLM API. Please ensure your GLM_API_KEY is configured correctly.",
        variant: "destructive"
      })
      setMode("raw")
    } finally {
      setIsLoading(false)
    }
  }

  // Handle clicking outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        // Only close if not clicking a portal element or active toast
        const target = event.target as HTMLElement
        if (!target.closest('[role="status"]') && !target.closest('.prompt-cart-trigger')) {
          setIsOpen(false)
        }
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isOpen])

  if (items.length === 0) return null

  const compilePrompt = () => {
    const itemsFormatted = items.map((item, idx) => `
### Component ${idx + 1}: ${item.title} (${item.category} - Source: ${item.source.toUpperCase()})
Description: ${item.description}
Code implementation structure:
\`\`\`${item.source === 'css' ? 'css' : 'tsx'}
${item.code}
\`\`\`
`).join('\n')

    return `You are an expert Frontend Developer and AI App Builder assistant. 
I want you to build an animation layer or a layout in my project featuring the following component(s) from our reference design library.

---

## SELECTED COMPONENTS:
${itemsFormatted}

---

## ENVIRONMENT TARGET:
* Framework & Stack: ${target}

---

${requirements.trim() ? `## CUSTOM MODIFICATIONS & NOTES:\n* ${requirements.trim()}\n\n---\n` : ''}

## INTEGRATION DIRECTIVES FOR THE AI:
1. Integrate the select components cleanly into a unified interface, maintaining the exact layout structures, animations, and properties.
2. If utilizing GSAP animation components:
   - Ensure the latest GSAP core and ScrollTrigger libraries are installed.
   - Autoregister plugins (e.g. \`gsap.registerPlugin(ScrollTrigger)\`).
   - Clean up timelines and ScrollTriggers on component unmount (use useGSAP hook or standard useEffect cleanup).
3. If utilizing Framer Motion components:
   - Match the spring values, inView options, and layoutId transitions.
4. Maintain responsiveness, high visual fidelity (curated gradients, neon effects), and standard accessibility elements.
`
  }

  const handleCopy = () => {
    const prompt = mode === "ai" && aiPrompt ? aiPrompt : compilePrompt()
    navigator.clipboard.writeText(prompt).then(() => {
      setCopied(true)
      toast({
        title: "Prompt Copied!",
        description: `Compiled prompt for ${items.length} component(s) copied. Paste it directly into your AI App Builder!`,
      })
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <>
      {/* Floating Trigger Pill */}
      <button
        onClick={() => setIsOpen(true)}
        className="prompt-cart-trigger fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-3 text-xs font-bold text-[#060608] shadow-[0_4px_24px_rgba(6,182,212,0.4)] transition-all hover:scale-105 active:scale-95 animate-bounce hover:animate-none"
      >
        <Sparkles className="h-4 w-4 animate-pulse" />
        AI Prompt Builder
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 text-[10px] font-black text-cyan-400 border border-cyan-500/30">
          {items.length}
        </span>
      </button>

      {/* Slide-out Sheet Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/60 backdrop-blur-xs transition-opacity duration-300">
          <div 
            ref={drawerRef}
            className="relative flex h-full w-full max-w-md flex-col border-l border-white/5 bg-[#07070b]/95 p-6 shadow-2xl backdrop-blur-md animate-in slide-in-from-right duration-350"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-black tracking-wider uppercase text-zinc-100">AI Prompt Cart</span>
                <span className="rounded bg-cyan-950/50 border border-cyan-850 px-1.5 py-0.5 text-[10px] font-bold text-cyan-400">
                  {items.length} Selected
                </span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="rounded p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Selector */}
            <div className="mt-4 flex rounded-xl bg-zinc-950 p-1 border border-white/5 mx-2 shrink-0">
              <button
                type="button"
                onClick={() => setMode("raw")}
                className={`flex-1 rounded-lg py-1.5 text-center text-xs font-bold transition-all cursor-pointer ${
                  mode === "raw" 
                    ? "bg-white text-zinc-950 font-extrabold shadow-sm" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Standard Output
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("ai")
                  if (!aiPrompt && !isLoading) {
                    handleEnhanceWithAI()
                  }
                }}
                className={`flex-1 rounded-lg py-1.5 text-center text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  mode === "ai" 
                    ? "bg-cyan-500 text-zinc-950 font-extrabold shadow-sm" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                GLM Enhanced
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-3.5 scrollbar-thin">
              {mode === "raw" ? (
                <>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 block">Active Components</span>
                  
                  {items.map((item) => (
                    <div 
                      key={item.id} 
                      className="flex items-start justify-between gap-3 rounded-2xl border border-white/5 bg-zinc-950/60 p-3.5"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-bold text-white leading-tight">{item.title}</span>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="rounded bg-zinc-900 border border-white/5 px-1.5 py-0.5 text-[8px] font-mono text-zinc-400">
                            {item.category}
                          </span>
                          <span className={`rounded px-1.5 py-0.5 text-[8px] font-semibold border ${
                            item.source === "gsap" 
                              ? "bg-emerald-950/30 text-emerald-400 border-emerald-900/30" 
                              : item.source === "motion" 
                              ? "bg-rose-950/30 text-rose-400 border-rose-900/30" 
                              : "bg-violet-950/30 text-violet-400 border-violet-900/30"
                          }`}>
                            {item.source.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-zinc-600 hover:text-red-400 transition-colors p-1 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </>
              ) : (
                <div className="flex flex-col h-full gap-3 px-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 block">AI Prompt Preview</span>
                  
                  {isLoading ? (
                    <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-cyan-800/20 rounded-2xl bg-cyan-950/5 p-8 text-center gap-3">
                      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-950 border border-cyan-850 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                        <Sparkles className="h-5 w-5 text-cyan-400 animate-pulse" />
                      </div>
                      <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider animate-pulse">GLM-5.2 is thinking...</span>
                      <p className="text-[10px] text-zinc-500 max-w-[200px] leading-relaxed">
                        Synthesizing GSAP component codes and instructions into a refined engineering prompt.
                      </p>
                    </div>
                  ) : aiPrompt ? (
                    <div className="flex-1 border border-white/5 rounded-2xl bg-zinc-950/50 p-4 font-mono text-[10px] leading-relaxed overflow-y-auto max-h-[300px] text-zinc-400 whitespace-pre-wrap select-text">
                      {aiPrompt}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-white/5 rounded-2xl p-8 text-center gap-3">
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Prompt Not Generated</span>
                      <Button
                        type="button"
                        onClick={handleEnhanceWithAI}
                        className="bg-cyan-500 text-zinc-950 hover:bg-cyan-400 font-extrabold text-xs rounded-xl cursor-pointer"
                      >
                        Generate Enhanced Prompt
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Prompt customization settings */}
            <div className="border-t border-white/5 pt-4 space-y-4">
              
              {/* Target Env */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Target Framework</span>
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-300 focus:outline-none focus:border-cyan-500/50"
                >
                  <option>React/Next.js App Router + Tailwind</option>
                  <option>Vite React + Tailwind CSS</option>
                  <option>Vanilla HTML5 / CSS3 / JavaScript</option>
                  <option>Vue.js / Nuxt + Tailwind</option>
                  <option>Svelte / SvelteKit</option>
                </select>
              </div>

              {/* Requirements textarea */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Custom Prompts / Context</span>
                <textarea
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="e.g. Change colors to purple theme, trigger animations on hover of parent containers, add subheadings..."
                  className="w-full min-h-[70px] bg-zinc-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-cyan-500/50 resize-none font-medium"
                />
              </div>

              {/* Workspace Creators panel */}
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Workspace Creators</span>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      const prompt = compilePrompt();
                      window.open(`/chat?mode=artifact&autoSend=true&prompt=${encodeURIComponent(prompt)}`, '_blank');
                    }}
                    className="h-9 bg-cyan-950/45 hover:bg-cyan-950/80 text-cyan-400 border border-cyan-500/20 font-bold text-[10px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    Artifact Creator
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      const prompt = compilePrompt();
                      window.open(`/chat?mode=skill&autoSend=true&prompt=${encodeURIComponent(prompt)}`, '_blank');
                    }}
                    className="h-9 bg-purple-950/45 hover:bg-purple-950/80 text-purple-400 border border-purple-500/20 font-bold text-[10px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-[0.98]"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Skill Creator
                  </Button>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex gap-2.5 pt-2">
                <Button
                  onClick={handleCopy}
                  className="flex-1 h-10 bg-cyan-500 text-zinc-950 hover:bg-cyan-400 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(6,182,212,0.25)] transition-all active:scale-[0.98]"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                  Copy Compiled AI Prompt
                </Button>
                
                <Button
                  onClick={clearCart}
                  variant="outline"
                  className="h-10 px-3 border-white/5 bg-white/5 hover:bg-white/10 hover:text-white rounded-xl text-zinc-400"
                >
                  Clear
                </Button>
              </div>

            </div>

          </div>
        </div>
      )}
    </>
  )
}
export default PromptCartDrawer
