'use client'

import { createContext, useContext } from "react"

export interface SpringSettings {
  stiffness?: number
  damping?: number
  mass?: number
}

const SpringContext = createContext<{
  settings: SpringSettings
  active: boolean
} | null>(null)

export function SpringProvider({
  children,
  settings,
  active = false,
}: {
  children: React.ReactNode
  settings: SpringSettings
  active?: boolean
}) {
  return (
    <SpringContext.Provider value={{ settings, active }}>
      {children}
    </SpringContext.Provider>
  )
}

export function useSpringSettings(fallback: {
  type: "spring"
  stiffness: number
  damping: number
  mass: number
}) {
  const ctx = useContext(SpringContext)
  if (ctx && ctx.active) {
    return {
      type: "spring" as const,
      stiffness: ctx.settings.stiffness ?? fallback.stiffness,
      damping: ctx.settings.damping ?? fallback.damping,
      mass: ctx.settings.mass ?? fallback.mass,
    }
  }
  return fallback
}
