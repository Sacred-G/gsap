"use client";

import { useState } from "react";
import { StarRating } from "@/components/motion/star-rating";

export function StarRatingPreview() {
  const [value, setValue] = useState(3);
  return (
    <div className="flex flex-col items-center gap-4 p-6">
      <StarRating value={value} onChange={setValue} />
      <p className="text-sm text-muted-foreground">
        {value > 0 ? `You rated ${value} out of 5` : "Tap a star to rate"}
      </p>
      <StarRating value={4} readOnly size={18} />
    </div>
  );
}
