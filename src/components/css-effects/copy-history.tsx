'use client'

import { useState, useEffect, useCallback } from "react"

export interface HistoryItem {
  effectId: string
  effectTitle: string
  category: string
  format: string
  formatLabel: string
  language: string
  code: string
  timestamp?: number
}

export function useCopyHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const stored = localStorage.getItem("css_effects_copy_history")
        if (stored) {
          setHistory(JSON.parse(stored))
        }
      } catch (e) {
        // ignore
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [])

  const push = useCallback((item: HistoryItem) => {
    setHistory((prev) => {
      // Prepend and filter duplicates
      const filtered = prev.filter(
        (x) => !(x.effectId === item.effectId && x.format === item.format)
      )
      const next = [{ ...item, timestamp: Date.now() }, ...filtered].slice(0, 50)
      try {
        localStorage.setItem("css_effects_copy_history", JSON.stringify(next))
      } catch (e) {
        // ignore
      }
      return next
    })
  }, [])

  const clear = useCallback(() => {
    setHistory([])
    try {
      localStorage.removeItem("css_effects_copy_history")
    } catch (e) {
      // ignore
    }
  }, [])

  return { history, push, clear }
}
