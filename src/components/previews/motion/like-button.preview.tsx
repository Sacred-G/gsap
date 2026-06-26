"use client";

import { LikeButton } from "@/components/motion/like-button";

export function LikeButtonPreview() {
  return (
    <div className="flex items-center justify-center gap-6 p-6">
      <LikeButton count={128} />
      <LikeButton defaultLiked count={42} />
    </div>
  );
}
