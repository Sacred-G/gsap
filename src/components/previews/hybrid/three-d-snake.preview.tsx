'use client'

import { ThreeDSnake } from "@/components/motion/hybrid/three-d-snake"

export function ThreeDSnakePreview() {
  return (
    <div className="w-full">
      <ThreeDSnake isMini={true} />
    </div>
  )
}
