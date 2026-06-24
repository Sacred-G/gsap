"use client"

import { useState } from "react"
import { CurtainTransition, type CurtainType } from "@/components/motion/screen-transitions/curtain-transition"
import { Button } from "@/components/ui/button"
import { Settings } from "lucide-react"

export function CurtainTransitionPreview() {
  const [isCovered, setIsCovered] = useState(false)
  const [viewIndex, setViewIndex] = useState(1) // Start at View 2 ("Studio") to match the screenshot!
  const [coverType, setCoverType] = useState<CurtainType>("pixels")
  const [revealType, setRevealType] = useState<CurtainType>("iris")

  const views = [
    { subtitle: "PAGE 01", title: "Creative" },
    { subtitle: "PAGE 02", title: "Studio" },
    { subtitle: "PAGE 03", title: "Portfolio" },
    { subtitle: "PAGE 04", title: "Agency" },
  ]

  const handleTransition = () => {
    if (isCovered) return
    setIsCovered(true)
    
    setTimeout(() => {
      setViewIndex((prev) => (prev + 1) % views.length)
      setIsCovered(false)
    }, 900) // 900ms allows the entrance transition to fully cover
  }

  const currentView = views[viewIndex]

  const transitionOptions = [
    { label: "Fade", value: "fade" },
    { label: "Wipe", value: "wipe" },
    { label: "Clip wipe", value: "clipWipe" },
    { label: "Iris", value: "iris" },
    { label: "Doors", value: "doors" },
    { label: "Pixels", value: "pixels" },
    { label: "Blinds", value: "blinds" },
    { label: "Shutter", value: "shutter" },
    { label: "Stagger wipe", value: "staggerWipe" },
  ]

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Viewport Wrapper */}
      <div className="relative h-[420px] w-full overflow-hidden rounded-xl border border-white/10 bg-black">
        <CurtainTransition 
          isCovered={isCovered} 
          color="#000000"
          type={coverType}
          revealType={revealType}
        >
          {/* Main Slide Page View */}
          <div className="relative flex h-full w-full flex-col justify-between p-12 bg-black select-none">
            {/* Slide Information */}
            <div className="flex flex-col gap-2 mt-4">
              <span className="text-xs md:text-sm font-black tracking-widest text-amber-500 uppercase">
                &gt; {currentView.subtitle}
              </span>
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-amber-400 leading-none">
                {currentView.title}
              </h2>
              <span className="text-[10px] font-bold tracking-widest text-amber-500/70 uppercase font-mono mt-1.5">
                {coverType.toUpperCase()} &rarr; {revealType.toUpperCase()}
              </span>
            </div>

            {/* Bottom Controls Overlay */}
            <div className="relative z-[40] flex items-center justify-between w-full max-w-xl mx-auto rounded-xl border border-white/5 bg-zinc-950/80 p-3 backdrop-blur-md self-center mt-auto">
              <div className="flex items-center gap-3">
                {/* Settings Gear */}
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 border border-white/5 text-zinc-500">
                  <Settings className="h-3.5 w-3.5" />
                </div>
                
                {/* Select Cover Curtain */}
                <div className="relative">
                  <select
                    value={coverType}
                    onChange={(e) => setCoverType(e.target.value as CurtainType)}
                    className="bg-zinc-900 border border-white/5 rounded-lg px-2.5 py-1 text-xs font-semibold text-zinc-300 focus:outline-none cursor-pointer pr-6 appearance-none"
                  >
                    {transitionOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-zinc-950 text-zinc-300">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-zinc-500 text-[10px]">&darr;</div>
                </div>

                <span className="text-[10px] font-bold tracking-wider text-zinc-500 uppercase">
                  &rarr; REVEAL
                </span>

                {/* Select Reveal Curtain */}
                <div className="relative">
                  <select
                    value={revealType}
                    onChange={(e) => setRevealType(e.target.value as CurtainType)}
                    className="bg-zinc-900 border border-white/5 rounded-lg px-2.5 py-1 text-xs font-semibold text-zinc-300 focus:outline-none cursor-pointer pr-6 appearance-none"
                  >
                    {transitionOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-zinc-950 text-zinc-300">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-zinc-500 text-[10px]">&darr;</div>
                </div>
              </div>

              {/* Run Trigger */}
              <Button 
                onClick={handleTransition} 
                disabled={isCovered}
                className="h-8 bg-amber-500 text-zinc-950 hover:bg-amber-400 font-extrabold text-xs px-5 rounded-lg border-none cursor-pointer shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              >
                RUN
              </Button>
            </div>
          </div>
        </CurtainTransition>
      </div>

      {/* APIS Indicator Section */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/5 bg-[#09090c] p-3 text-xs">
        <span className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase mr-1">APIS</span>
        {["blinds", "clipWipe", "doors", "fade", "iris", "pixels", "shutter", "staggerWipe", "wipe", "useCurtains"].map((api) => (
          <code key={api} className="bg-zinc-900 border border-white/5 px-2 py-0.5 rounded text-[11px] text-zinc-400 font-mono">
            {api}
          </code>
        ))}
      </div>
    </div>
  )
}
