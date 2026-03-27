"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Zap, ArrowRight, BadgeCheck, Youtube, Twitter, Twitch } from "lucide-react"
import { Header } from "@/components/header"
import { StellarBanner } from "@/components/stellar-banner"
import { LiveTipFeed } from "@/components/live-tip-feed"
import { Leaderboard } from "@/components/leaderboard"
import { CREATORS, INITIAL_TIP_FEED, formatNumber, formatUSD, type Creator } from "@/lib/data"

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

function FeaturedCreatorCard({ creator }: { creator: Creator }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <Link
      href={`/creator/${creator.handle}`}
      className="relative rounded-2xl bg-navy-card border border-border p-6 overflow-hidden group transition-all duration-300 hover:border-cyan/30"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Glassmorphism glow */}
      <div className={`absolute -top-20 -right-20 w-40 h-40 bg-cyan/20 rounded-full blur-3xl transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-50'}`} />

      <div className="relative">
        {/* Avatar */}
        <div className="flex items-start gap-4 mb-4">
          <div className="relative">
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-r from-cyan to-gold transition-all duration-500 ${
                isHovered ? "animate-pulse scale-110 opacity-100" : "opacity-50"
              }`}
              style={{ padding: "3px", margin: "-3px" }}
            />
            <img
              src={creator.avatar}
              alt={creator.name}
              className="w-14 h-14 rounded-full bg-navy-elevated relative z-10"
            />
            {creator.verified && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-cyan rounded-full flex items-center justify-center z-20">
                <BadgeCheck className="w-3 h-3 text-navy-deep" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-foreground truncate">{creator.name}</h3>
              <PlatformIcon platform={creator.platform} />
            </div>
            <p className="text-muted-foreground text-sm">@{creator.handle}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-sm">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-gold" />
            <span className="text-foreground font-mono">
              {formatNumber(creator.totalTips)} tips
            </span>
          </div>
          <div className="w-px h-4 bg-border" />
          <span className="text-cyan font-mono">
            {formatNumber(creator.totalXLM)} XLM
          </span>
        </div>

        {/* CTA */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{creator.subscribers} subscribers</span>
          <span className="flex items-center gap-1 text-sm text-cyan group-hover:underline">
            Tip Now <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function HeroSection() {
  return (
    <section className="py-16 text-center">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
          Instant Micro-Tipping for Creators
        </h1>
        <p className="text-lg text-muted-foreground mb-8 text-pretty">
          Send instant tips to your favorite creators powered by Stellar blockchain. Fast, low-cost, and borderless.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <Link
            href="#creators"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan to-cyan/80 text-navy-deep font-bold hover:shadow-lg hover:shadow-cyan/30 transition-all"
          >
            Start Tipping
          </Link>
          <Link
            href="#how-it-works"
            className="px-6 py-3 rounded-xl bg-navy-elevated border border-border text-foreground font-medium hover:border-cyan/50 transition-all"
          >
            How It Works
          </Link>
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Connect Your Wallet",
      description: "Connect your Freighter wallet to get started with Stellar-based tipping.",
    },
    {
      step: "02",
      title: "Choose a Creator",
      description: "Browse verified creators and select who you want to support.",
    },
    {
      step: "03",
      title: "Send a Tip",
      description: "Pick an amount, add an optional message, and send instantly.",
    },
  ]

  return (
    <section id="how-it-works" className="py-12">
      <h2 className="text-2xl font-bold text-foreground mb-8 text-center">How It Works</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {steps.map((item, index) => (
          <div
            key={index}
            className="relative p-6 rounded-2xl bg-navy-card border border-border"
          >
            <span className="text-4xl font-bold text-cyan/20">{item.step}</span>
            <h3 className="text-lg font-bold text-foreground mt-2 mb-2">{item.title}</h3>
            <p className="text-sm text-muted-foreground">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function HomePage() {
  const [tipFeed, setTipFeed] = useState(INITIAL_TIP_FEED)

  // Simulate live tips
  useEffect(() => {
    const interval = setInterval(() => {
      const creators = ["mkbhd", "veritasium", "linustechtips", "mattdavella", "caseyneistat"]
      const tippers = ["anon", "stellar_fan", "crypto_lover", "tech_guru", "night_owl"]
      const amounts = [0.01, 0.1, 0.5, 1, 2, 5]
      
      const newTip = {
        id: Date.now(),
        tipper: tippers[Math.floor(Math.random() * tippers.length)],
        creator: creators[Math.floor(Math.random() * creators.length)],
        amount: amounts[Math.floor(Math.random() * amounts.length)],
        time: 0,
      }
      
      setTipFeed((prev) => [newTip, ...prev.slice(0, 4)])
    }, 8000)

    return () => clearInterval(interval)
  }, [])

  // Update tip times
  useEffect(() => {
    const interval = setInterval(() => {
      setTipFeed((prev) =>
        prev.map((tip) => ({ ...tip, time: tip.time + 1 }))
      )
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <StellarBanner />

      <main className="max-w-[1100px] mx-auto px-4">
        <HeroSection />

        {/* Featured Creators */}
        <section id="creators" className="py-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Featured Creators</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CREATORS.slice(0, 6).map((creator) => (
              <FeaturedCreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LiveTipFeed tips={tipFeed} />
            <Leaderboard creators={CREATORS} />
          </div>
        </section>

        <HowItWorks />
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-12">
        <div className="max-w-[1100px] mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-cyan to-gold flex items-center justify-center">
              <Zap className="w-4 h-4 text-navy-deep" />
            </div>
            <span className="text-lg font-bold text-foreground">TipFlow</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Powered by Stellar blockchain. Fast, low-cost, borderless tipping.
          </p>
        </div>
      </footer>
    </div>
  )
}
