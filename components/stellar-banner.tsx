import { Clock, DollarSign, Target, Globe } from "lucide-react"

export function StellarBanner() {
  const advantages = [
    { icon: <Clock className="w-4 h-4" />, text: "~5s settlement" },
    { icon: <DollarSign className="w-4 h-4" />, text: "~0.00001 XLM fee" },
    { icon: <Target className="w-4 h-4" />, text: "No minimums" },
    { icon: <Globe className="w-4 h-4" />, text: "Global, borderless" },
  ]

  return (
    <div className="bg-gradient-to-r from-cyan/10 via-navy-elevated to-gold/10 border-b border-border py-3">
      <div className="max-w-[1100px] mx-auto px-4">
        <div className="flex items-center justify-center gap-6 md:gap-10 flex-wrap text-sm">
          {advantages.map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-muted-foreground">
              <span className="text-cyan">{item.icon}</span>
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
