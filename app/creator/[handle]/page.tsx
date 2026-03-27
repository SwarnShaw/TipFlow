"use client"

import { useState, useCallback, use } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Zap,
  Copy,
  Check,
  ExternalLink,
  Wallet,
  BadgeCheck,
  Youtube,
  Twitter,
  Twitch,
  MessageSquare,
  Share2,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react"
import { Header } from "@/components/header"
import { StellarBanner } from "@/components/stellar-banner"
import { ConfettiCanvas } from "@/components/confetti-canvas"
import { useWallet } from "@/lib/wallet-context"
import { sendTip, getExplorerUrl } from "@/lib/contract"
import {
  CREATORS,
  TIP_AMOUNTS,
  formatNumber,
  formatXLM,
  formatUSD,
  truncateWallet,
} from "@/lib/data"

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

function CreatorCard({
  creator,
  totalXLM,
}: {
  creator: (typeof CREATORS)[0]
  totalXLM: number
}) {
  const [copied, setCopied] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  const handleCopyWallet = async () => {
    await navigator.clipboard.writeText(creator.walletAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative rounded-2xl bg-navy-card border border-border p-6 overflow-hidden">
      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Glassmorphism glow */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-gold/10 rounded-full blur-3xl" />

      <div className="relative">
        {/* Avatar with animated ring */}
        <div className="flex items-start gap-4 mb-4">
          <div
            className="relative"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-r from-cyan to-gold transition-all duration-500 ${
                isHovered ? "animate-pulse scale-110 opacity-100" : "opacity-50"
              }`}
              style={{ padding: "3px", margin: "-3px" }}
            />
            <img
              src={creator.avatar}
              alt={creator.name}
              className="w-16 h-16 rounded-full bg-navy-elevated relative z-10"
            />
            {creator.verified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-cyan rounded-full flex items-center justify-center z-20">
                <BadgeCheck className="w-4 h-4 text-navy-deep" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-foreground truncate">{creator.name}</h2>
              <PlatformIcon platform={creator.platform} />
            </div>
            <p className="text-muted-foreground text-sm">@{creator.handle}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {creator.subscribers} subscribers
            </p>
          </div>
        </div>

        {/* Bio */}
        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{creator.bio}</p>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-sm">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-gold" />
            <span className="text-foreground font-mono">
              {formatNumber(creator.totalTips)} tips
            </span>
          </div>
          <div className="w-px h-4 bg-border" />
          <span className="text-cyan font-mono font-medium">
            {formatNumber(totalXLM)} XLM earned
          </span>
        </div>

        {/* Verified badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan/10 border border-cyan/20 mb-4">
          <BadgeCheck className="w-3.5 h-3.5 text-cyan" />
          <span className="text-xs text-cyan font-medium">Verified on Stellar</span>
        </div>

        {/* Wallet address */}
        <button
          onClick={handleCopyWallet}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-navy-elevated border border-border hover:border-cyan/30 transition-all group"
        >
          <span className="text-xs font-mono text-muted-foreground">
            {truncateWallet(creator.walletAddress)}
          </span>
          {copied ? (
            <Check className="w-4 h-4 text-green-400" />
          ) : (
            <Copy className="w-4 h-4 text-muted-foreground group-hover:text-cyan transition-colors" />
          )}
        </button>
      </div>
    </div>
  )
}

function QuickTipPanel({
  creator,
  onSuccess,
}: {
  creator: (typeof CREATORS)[0]
  onSuccess: (amount: number, message: string, txHash: string) => void
}) {
  const wallet = useWallet()
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [customAmount, setCustomAmount] = useState("")
  const [isCustom, setIsCustom] = useState(false)
  const [showUSD, setShowUSD] = useState(false)
  const [message, setMessage] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [tipError, setTipError] = useState<string | null>(null)
  const [ripplePos, setRipplePos] = useState<{ x: number; y: number } | null>(null)

  const effectiveAmount = isCustom ? parseFloat(customAmount) || 0 : selectedAmount || 0
  const walletBalance = wallet.balance ? parseFloat(wallet.balance) : 0
  const hasInsufficientBalance = wallet.isConnected && effectiveAmount > walletBalance

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount)
    setIsCustom(false)
    setCustomAmount("")
  }

  const handleCustomClick = () => {
    setIsCustom(true)
    setSelectedAmount(null)
  }

  const handleSendTip = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (effectiveAmount <= 0 || !wallet.publicKey) return

    const rect = e.currentTarget.getBoundingClientRect()
    setRipplePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })

    setIsProcessing(true)
    setTipError(null)

    try {
      // Real Soroban contract invocation
      const result = await sendTip(
        wallet.publicKey,
        creator.walletAddress,
        effectiveAmount
      )

      if (result.success) {
        onSuccess(effectiveAmount, message, result.txHash)
        setSelectedAmount(null)
        setCustomAmount("")
        setMessage("")
        setIsCustom(false)
        // Refresh wallet balance after successful tip
        wallet.refreshBalance()
      } else {
        setTipError(result.error || "Transaction failed")
      }
    } catch (err) {
      setTipError(err instanceof Error ? err.message : "Failed to send tip")
    } finally {
      setIsProcessing(false)
      setRipplePos(null)
    }
  }

  const canSendTip = wallet.isConnected && effectiveAmount > 0 && !isProcessing && !hasInsufficientBalance

  return (
    <div className="rounded-2xl bg-navy-card border border-border p-6 relative overflow-hidden">
      {/* Glassmorphism effects */}
      <div className="absolute -top-10 -left-10 w-32 h-32 bg-gold/10 rounded-full blur-3xl" />

      <div className="relative">
        <h3 className="text-lg font-bold text-foreground mb-4">Quick Tip</h3>

        {/* Wallet connection warning */}
        {!wallet.isConnected && (
          <div className="mb-4 p-3 rounded-lg bg-gold/10 border border-gold/20 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-gold mt-0.5 shrink-0" />
            <div>
              <p className="text-sm text-gold font-medium">Wallet not connected</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Connect your Freighter wallet to send tips.
              </p>
              <button
                onClick={wallet.connect}
                disabled={wallet.isLoading}
                className="inline-flex items-center gap-1.5 text-xs text-cyan hover:text-gold transition-colors mt-2 font-medium"
              >
                {wallet.isLoading ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Wallet className="w-3 h-3" />
                    Connect Freighter Wallet
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {(wallet.error || tipError) && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-sm text-destructive">{tipError || wallet.error}</p>
          </div>
        )}

        {/* Wallet balance display */}
        {wallet.isConnected && wallet.balance && (
          <div className="mb-4 p-3 rounded-lg bg-cyan/10 border border-cyan/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-cyan" />
              <span className="text-sm text-muted-foreground">Your Balance:</span>
            </div>
            <span className="text-sm font-mono text-gold font-medium">
              {parseFloat(wallet.balance).toFixed(4)} XLM
            </span>
          </div>
        )}

        {/* Insufficient balance warning */}
        {hasInsufficientBalance && (
          <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="text-sm text-destructive font-medium">Insufficient balance</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                You need {effectiveAmount.toFixed(2)} XLM but only have {walletBalance.toFixed(4)} XLM
              </p>
            </div>
          </div>
        )}

        {/* Preset amounts */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {TIP_AMOUNTS.map((amount) => (
            <button
              key={amount}
              onClick={() => handleAmountSelect(amount)}
              className={`relative px-3 py-3 rounded-xl border transition-all duration-300 transform active:scale-95 ${
                selectedAmount === amount && !isCustom
                  ? "bg-cyan/20 border-cyan shadow-lg shadow-cyan/20 scale-105"
                  : "bg-navy-elevated border-border hover:border-cyan/50"
              }`}
            >
              <span className="block text-sm font-mono font-bold text-foreground">
                {amount} XLM
              </span>
              <span className="block text-xs text-muted-foreground font-mono">
                {formatUSD(amount)}
              </span>
            </button>
          ))}
          <button
            onClick={handleCustomClick}
            className={`px-3 py-3 rounded-xl border transition-all duration-300 ${
              isCustom
                ? "bg-cyan/20 border-cyan shadow-lg shadow-cyan/20"
                : "bg-navy-elevated border-border hover:border-cyan/50"
            }`}
          >
            <span className="block text-sm font-bold text-foreground">Custom</span>
            <span className="block text-xs text-muted-foreground">Any amount</span>
          </button>
        </div>

        {/* Custom amount input */}
        {isCustom && (
          <div className="mb-4 animate-in slide-in-from-top-2 duration-200">
            <div className="relative">
              <input
                type="number"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-4 py-3 rounded-xl bg-navy-elevated border border-border focus:border-cyan focus:outline-none text-foreground font-mono placeholder:text-muted-foreground"
                min="0"
                step="0.01"
              />
              <button
                onClick={() => setShowUSD(!showUSD)}
                className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 rounded bg-navy-card text-xs font-mono text-muted-foreground hover:text-cyan transition-colors"
              >
                {showUSD ? "USD" : "XLM"}
              </button>
            </div>
            {customAmount && (
              <p className="mt-1 text-xs text-muted-foreground font-mono text-right">
                = {showUSD ? `${customAmount} USD` : formatUSD(parseFloat(customAmount))}
              </p>
            )}
          </div>
        )}

        {/* Message input */}
        <div className="mb-4">
          <div className="relative">
            <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value.slice(0, 140))}
              placeholder={`Add a note to @${creator.handle}...`}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-elevated border border-border focus:border-cyan focus:outline-none text-foreground text-sm placeholder:text-muted-foreground resize-none"
              rows={2}
              maxLength={140}
            />
            <span className="absolute right-3 bottom-2 text-xs text-muted-foreground">
              {message.length}/140
            </span>
          </div>
        </div>

        {/* Send button */}
        <button
          onClick={handleSendTip}
          disabled={!canSendTip}
          className={`relative w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 overflow-hidden ${
            canSendTip
              ? "bg-gradient-to-r from-gold to-gold/80 text-navy-deep hover:shadow-lg hover:shadow-gold/30 active:scale-98"
              : "bg-navy-elevated text-muted-foreground cursor-not-allowed"
          }`}
        >
          {/* Shimmer effect */}
          {canSendTip && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer" />
          )}

          {/* Ripple effect */}
          {ripplePos && (
            <span
              className="absolute w-2 h-2 bg-white/40 rounded-full animate-ping"
              style={{ left: ripplePos.x, top: ripplePos.y }}
            />
          )}

          <span className="relative z-10 flex items-center justify-center gap-2">
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Sending...
              </>
            ) : !wallet.isConnected ? (
              <>
                <Wallet className="w-5 h-5" />
                Connect Wallet to Tip
              </>
            ) : hasInsufficientBalance ? (
              <>
                <AlertCircle className="w-5 h-5" />
                Insufficient Balance
              </>
            ) : (
              <>
                Send Tip <Zap className="w-5 h-5" />
              </>
            )}
          </span>
        </button>

        {effectiveAmount > 0 && (
          <p className="text-center text-xs text-muted-foreground mt-2 font-mono">
            {formatXLM(effectiveAmount)} XLM = {formatUSD(effectiveAmount)}
          </p>
        )}
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  )
}

function SuccessModal({
  amount,
  creator,
  txHash,
  onClose,
}: {
  amount: number
  creator: (typeof CREATORS)[0]
  txHash: string
  onClose: () => void
}) {
  const displayHash = txHash
    ? `${txHash.slice(0, 8)}...${txHash.slice(-6)}`
    : "pending..."
  const explorerUrl = txHash ? getExplorerUrl(txHash) : "#"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy-deep/90 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-navy-card border border-cyan/30 rounded-2xl p-8 max-w-md w-full animate-in zoom-in-95 duration-300">
        {/* Success checkmark */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan to-gold flex items-center justify-center animate-bounce">
            <Check className="w-10 h-10 text-navy-deep" strokeWidth={3} />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center text-foreground mb-2">Tip Sent!</h2>

        <p className="text-center text-cyan font-mono text-lg mb-4">
          {formatXLM(amount)} XLM to @{creator.handle}
        </p>

        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-6">
          <Zap className="w-4 h-4 text-gold" />
          <span>Confirmed on Stellar blockchain</span>
        </div>

        {/* Transaction hash */}
        <div className="bg-navy-elevated rounded-lg p-3 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Transaction</span>
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-cyan hover:underline"
            >
              {displayHash}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* CTAs */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-navy-elevated border border-border hover:border-cyan/50 text-foreground font-medium transition-all"
          >
            Tip Another
          </button>
          <button className="flex-1 py-3 rounded-xl bg-cyan/20 border border-cyan/30 text-cyan font-medium hover:bg-cyan/30 transition-all flex items-center justify-center gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CreatorPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = use(params)
  const creator = CREATORS.find((c) => c.handle === handle)

  const [showSuccess, setShowSuccess] = useState(false)
  const [lastTipAmount, setLastTipAmount] = useState(0)
  const [lastTxHash, setLastTxHash] = useState("")
  const [showConfetti, setShowConfetti] = useState(false)
  const [totalXLM, setTotalXLM] = useState(creator?.totalXLM || 0)

  const handleTipSuccess = useCallback(
    (amount: number, _message: string, txHash: string) => {
      setTotalXLM((prev) => prev + amount)
      setLastTipAmount(amount)
      setLastTxHash(txHash)
      setShowConfetti(true)
      setShowSuccess(true)

      setTimeout(() => setShowConfetti(false), 3000)
    },
    []
  )

  if (!creator) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      <ConfettiCanvas active={showConfetti} />
      <Header />
      <StellarBanner />

      <main className="max-w-[800px] mx-auto px-4 py-8">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-cyan transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Creators
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CreatorCard creator={creator} totalXLM={totalXLM} />
          <QuickTipPanel creator={creator} onSuccess={handleTipSuccess} />
        </div>
      </main>

      {/* Success Modal */}
      {showSuccess && (
        <SuccessModal
          amount={lastTipAmount}
          creator={creator}
          txHash={lastTxHash}
          onClose={() => setShowSuccess(false)}
        />
      )}
    </div>
  )
}
