"use client";

import { SpotlightCard } from "@/components/motion/spotlight-card";

export function SpotlightCardPreview() {
  return (
    <div className="flex items-center justify-center p-6">
      <SpotlightCard className="w-[300px]">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">
          Pro plan
        </div>
        <h3 className="mt-2 text-2xl font-semibold text-foreground">Spotlight</h3>
        <p className="mt-3 text-sm text-muted-foreground">
          Move your cursor across the card — the glow and border highlight track
          the pointer.
        </p>
      </SpotlightCard>
    </div>
  );
}
