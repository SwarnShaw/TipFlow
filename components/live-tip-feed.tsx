"use client"

import { useState } from "react"
import { Zap } from "lucide-react"
import { type TipFeedItem, formatTimeAgo } from "@/lib/data"

export function LiveTipFeed({ tips }: { tips: TipFeedItem[] }) {
  const [isPaused, setIsPaused] = useState(false)

  return (
    <div className="rounded-2xl bg-navy-card border border-border p-4 overflow-hidden">
      <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        Live Tips
      </h3>

      <div
        className="space-y-2 max-h-48 overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {tips.map((tip, index) => (
          <div
            key={tip.id}
            className={`flex items-center gap-2 text-sm py-2 px-3 rounded-lg bg-navy-elevated/50 transition-all duration-500 ${
              !isPaused ? "animate-in slide-in-from-top-2" : ""
            }`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <Zap className="w-3.5 h-3.5 text-gold shrink-0" />
            <span className="text-muted-foreground">
              <span className="text-foreground font-medium">@{tip.tipper}</span> tipped{" "}
              <span className="text-gold font-mono">{tip.amount} XLM</span> to{" "}
              <span className="text-cyan">@{tip.creator}</span>
            </span>
            <span className="text-xs text-muted-foreground ml-auto shrink-0">
              {formatTimeAgo(tip.time)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
