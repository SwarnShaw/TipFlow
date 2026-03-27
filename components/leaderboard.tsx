"use client"

import Link from "next/link"
import { TrendingUp, Zap, Youtube, Twitter, Twitch } from "lucide-react"
import { type Creator, formatNumber, formatUSD } from "@/lib/data"

function PlatformIcon({ platform }: { platform: string }) {
  const iconClass = "w-4 h-4"
  switch (platform) {
    case "youtube":
      return <Youtube className={`${iconClass} text-red-500`} />
    case "twitter":
      return <Twitter className={`${iconClass} text-cyan`} />
    case "twitch":
      return <Twitch className={`${iconClass} text-purple-500`} />
    default:
      return null
  }
}

export function Leaderboard({ creators }: { creators: Creator[] }) {
  const sortedCreators = [...creators].sort((a, b) => b.totalXLM - a.totalXLM).slice(0, 5)

  return (
    <div className="rounded-2xl bg-navy-card border border-border p-4">
      <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-gold" />
        Top Creators This Week
      </h3>

      <div className="space-y-2">
        {sortedCreators.map((creator, index) => (
          <Link
            href={`/creator/${creator.handle}`}
            key={creator.id}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-navy-elevated/50 transition-all cursor-pointer group animate-in fade-in slide-in-from-left-2"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Rank */}
            <span className="w-6 text-2xl font-bold text-muted-foreground/50">
              {index + 1}
            </span>

            {/* Avatar */}
            <img
              src={creator.avatar}
              alt={creator.name}
              className="w-10 h-10 rounded-full bg-navy-elevated"
            />

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-medium text-foreground truncate">
                  {creator.name}
                </span>
                <PlatformIcon platform={creator.platform} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-cyan font-mono">
                  {formatNumber(creator.totalXLM)} XLM
                </span>
                <span className="text-xs text-muted-foreground">
                  ({formatUSD(creator.totalXLM)})
                </span>
              </div>
            </div>

            {/* Mini bar chart */}
            <div className="w-16 h-6 flex items-end gap-0.5">
              {[0.4, 0.6, 0.8, 0.5, 1].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 bg-cyan/30 rounded-t"
                  style={{ height: `${h * 100}%` }}
                />
              ))}
            </div>

            {/* Quick tip button */}
            <div className="p-2 rounded-lg bg-gold/20 text-gold opacity-0 group-hover:opacity-100 transition-opacity">
              <Zap className="w-4 h-4" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
