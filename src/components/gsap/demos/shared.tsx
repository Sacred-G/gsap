'use client'

import { useEffect, useRef } from "react"
import gsap from "gsap"

export interface DemoProps {
  /** Increment to replay the animation. */
  trigger: number
}

/**
 * Scoped GSAP effect runner.
 * - `setup` runs inside a gsap.context scoped to the returned ref.
 * - The root element is passed into `setup` so callbacks never reference the
 *   ref directly (keeps React's immutability lint happy).
 * - Re-runs whenever `trigger` changes (replay).
 * - On cleanup, ctx.revert() restores the DOM to its pre-animation state.
 */
export function useDemo(trigger: number, setup: (root: HTMLElement) => void) {
  const scope = useRef<HTMLDivElement | null>(null)
  const setupRef = useRef(setup)

  // Keep the latest setup without re-running the animation effect every render.
  useEffect(() => {
    setupRef.current = setup
  })

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (scope.current) setupRef.current(scope.current)
    }, scope)
    return () => ctx.revert()
  }, [trigger])

  return scope
}
