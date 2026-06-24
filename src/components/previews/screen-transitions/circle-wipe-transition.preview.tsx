"use client"

import { useState } from "react"
import { CircleWipeTransition } from "@/components/motion/screen-transitions/circle-wipe-transition"
import { Button } from "@/components/ui/button"

export function CircleWipeTransitionPreview() {
  const [isCovered, setIsCovered] = useState(false)
  const [viewIndex, setViewIndex] = useState(0)

  const handleTransition = () => {
    setIsCovered(true)
    
    setTimeout(() => {
      setViewIndex((prev) => (prev + 1) % 3)
      setIsCovered(false)
    }, 1000)
  }

  const views = [
    { bg: "bg-indigo-500", title: "View 1", text: "Welcome to the first screen." },
    { bg: "bg-amber-500", title: "View 2", text: "This is the second screen." },
    { bg: "bg-teal-500", title: "View 3", text: "And here is the third screen." },
  ]

  const currentView = views[viewIndex]

  return (
    <div className="flex h-[400px] w-full max-w-md flex-col items-center justify-center rounded-2xl border border-white/10 bg-zinc-950 p-4">
      <div className="relative h-full w-full overflow-hidden rounded-xl border border-white/5">
        <CircleWipeTransition 
          isCovered={isCovered} 
          color="#09090b"
        >
          <div className={`flex h-full w-full flex-col items-center justify-center p-6 text-center transition-colors duration-500 ${currentView.bg}`}>
            <h2 className="text-3xl font-black text-white">{currentView.title}</h2>
            <p className="mt-2 text-sm font-medium text-white/80">{currentView.text}</p>
            
            <Button 
              onClick={handleTransition} 
              variant="secondary"
              className="mt-6 bg-white/20 text-white hover:bg-white/30 backdrop-blur-md border border-white/20"
            >
              Trigger Transition
            </Button>
          </div>
        </CircleWipeTransition>
      </div>
    </div>
  )
}
