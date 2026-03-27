"use client"

import { useState } from "react"
import Link from "next/link"
import { Zap, Wallet, Loader2 } from "lucide-react"
import { useWallet } from "@/lib/wallet-context"
import { truncateWallet } from "@/lib/data"

export function Header() {
  const wallet = useWallet()
  const [showDropdown, setShowDropdown] = useState(false)

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-navy-deep/80 border-b border-border">
      <div className="max-w-[1100px] mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan to-gold flex items-center justify-center">
            <Zap className="w-5 h-5 text-navy-deep" />
          </div>
          <span className="text-xl font-bold text-foreground">TipFlow</span>
        </Link>

        {/* Wallet Connect Button */}
        {wallet.isConnected && wallet.publicKey ? (
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-3 px-4 py-2 rounded-lg bg-cyan/20 border border-cyan/50 hover:bg-cyan/30 transition-all duration-300"
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-sm font-mono text-cyan">{truncateWallet(wallet.publicKey)}</span>
              </div>
              {wallet.balance && (
                <div className="flex items-center gap-1 pl-3 border-l border-cyan/30">
                  <span className="text-sm font-mono text-gold">{parseFloat(wallet.balance).toFixed(2)}</span>
                  <span className="text-xs text-muted-foreground">XLM</span>
                </div>
              )}
            </button>

            {showDropdown && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                <div className="absolute top-full right-0 mt-2 w-72 bg-navy-card border border-border rounded-xl p-4 shadow-xl z-50">
                  <div className="text-xs text-muted-foreground mb-1">Connected Wallet</div>
                  <div className="text-sm font-mono text-foreground mb-3 break-all">
                    {wallet.publicKey}
                  </div>
                  
                  {wallet.balance && (
                    <div className="p-3 bg-navy-elevated rounded-lg mb-3">
                      <div className="text-xs text-muted-foreground mb-1">Balance</div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-mono text-gold">{parseFloat(wallet.balance).toFixed(4)}</span>
                        <span className="text-sm text-muted-foreground">XLM</span>
                      </div>
                      {wallet.network && (
                        <div className="text-xs text-cyan mt-1">{wallet.network} Network</div>
                      )}
                    </div>
                  )}
                  
                  <button
                    onClick={() => {
                      wallet.refreshBalance()
                    }}
                    className="w-full py-2 mb-2 rounded-lg bg-cyan/20 text-cyan text-sm font-medium hover:bg-cyan/30 transition-colors"
                  >
                    Refresh Balance
                  </button>
                  
                  <button
                    onClick={() => {
                      wallet.disconnect()
                      setShowDropdown(false)
                    }}
                    className="w-full py-2 rounded-lg bg-destructive/20 text-destructive text-sm font-medium hover:bg-destructive/30 transition-colors"
                  >
                    Disconnect
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {wallet.error && (
              <span className="text-xs text-destructive max-w-[200px] truncate">{wallet.error}</span>
            )}
            <button
              onClick={wallet.connect}
              disabled={wallet.isLoading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan/20 to-gold/20 border border-cyan/50 hover:border-cyan transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {wallet.isLoading ? (
                <Loader2 className="w-4 h-4 text-cyan animate-spin" />
              ) : (
                <Wallet className="w-4 h-4 text-cyan group-hover:text-gold transition-colors" />
              )}
              <span className="text-sm font-medium text-foreground">
                {wallet.isLoading ? "Connecting..." : "Connect Wallet"}
              </span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
