"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"

// Stellar Horizon API for fetching account balances
const HORIZON_URL = "https://horizon.stellar.org"
const HORIZON_TESTNET_URL = "https://horizon-testnet.stellar.org"

interface WalletContextType {
  isConnected: boolean
  publicKey: string | null
  balance: string | null
  network: string | null
  isLoading: boolean
  error: string | null
  isFreighterInstalled: boolean
  connect: () => Promise<void>
  disconnect: () => void
  refreshBalance: () => Promise<void>
  signTransaction: (xdr: string, opts?: { networkPassphrase?: string }) => Promise<{ signedTxXdr?: string; error?: unknown }>
}

const WalletContext = createContext<WalletContextType | null>(null)

async function fetchAccountBalance(publicKey: string, network: string): Promise<string> {
  const horizonUrl = network === "TESTNET" ? HORIZON_TESTNET_URL : HORIZON_URL
  
  try {
    const response = await fetch(`${horizonUrl}/accounts/${publicKey}`)
    
    if (!response.ok) {
      if (response.status === 404) {
        return "0" // Account not funded yet
      }
      throw new Error("Failed to fetch account")
    }
    
    const data = await response.json()
    const nativeBalance = data.balances?.find((b: { asset_type: string }) => b.asset_type === "native")
    return nativeBalance?.balance || "0"
  } catch {
    return "0"
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false)
  const [publicKey, setPublicKey] = useState<string | null>(null)
  const [balance, setBalance] = useState<string | null>(null)
  const [network, setNetwork] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isFreighterInstalled, setIsFreighterInstalled] = useState(false)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const refreshBalance = useCallback(async () => {
    if (!publicKey || !network) return
    
    const newBalance = await fetchAccountBalance(publicKey, network)
    setBalance(newBalance)
  }, [publicKey, network])

  // Check if Freighter is installed on mount
  useEffect(() => {
    if (!isClient) return

    const checkFreighter = async () => {
      try {
        const { isConnected: checkConnected, isAllowed, getAddress, getNetwork } = await import("@stellar/freighter-api")
        
        const connectionResult = await checkConnected()
        const extensionInstalled = connectionResult.isConnected
        
        setIsFreighterInstalled(extensionInstalled)
        
        if (extensionInstalled) {
          // Check if already allowed/connected
          const allowedResult = await isAllowed()
          if (allowedResult.isAllowed) {
            const addressResult = await getAddress()
            const networkResult = await getNetwork()
            
            if (addressResult.address) {
              setPublicKey(addressResult.address)
              setNetwork(networkResult.network || "PUBLIC")
              setIsConnected(true)
              
              // Fetch balance
              const bal = await fetchAccountBalance(addressResult.address, networkResult.network || "PUBLIC")
              setBalance(bal)
            }
          }
        }
      } catch {
        setIsFreighterInstalled(false)
      }
    }

    // Give extension time to inject
    const timer = setTimeout(checkFreighter, 300)
    return () => clearTimeout(timer)
  }, [isClient])

  const connect = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { isConnected: checkConnected, requestAccess, getAddress, getNetwork } = await import("@stellar/freighter-api")
      
      // Check if extension is available
      const connectionResult = await checkConnected()
      
      if (!connectionResult.isConnected) {
        setError("Freighter not detected. Please install the extension.")
        window.open("https://www.freighter.app/", "_blank")
        setIsLoading(false)
        return
      }

      setIsFreighterInstalled(true)

      // Request access - this WILL trigger the extension popup
      const accessResult = await requestAccess()
      
      if (accessResult.error) {
        const errorMsg = typeof accessResult.error === 'string' 
          ? accessResult.error 
          : accessResult.error.message || "Connection rejected"
        setError(errorMsg)
        setIsLoading(false)
        return
      }

      // If requestAccess returns an address directly, use it
      if (accessResult.address) {
        const networkResult = await getNetwork()
        const networkName = networkResult.network || "PUBLIC"
        
        setPublicKey(accessResult.address)
        setNetwork(networkName)
        setIsConnected(true)
        
        // Fetch balance
        const bal = await fetchAccountBalance(accessResult.address, networkName)
        setBalance(bal)
      } else {
        // Otherwise get the address separately
        const addressResult = await getAddress()
        
        if (addressResult.error) {
          const errorMsg = typeof addressResult.error === 'string' 
            ? addressResult.error 
            : addressResult.error.message || "Failed to get address"
          setError(errorMsg)
          setIsLoading(false)
          return
        }

        if (addressResult.address) {
          const networkResult = await getNetwork()
          const networkName = networkResult.network || "PUBLIC"
          
          setPublicKey(addressResult.address)
          setNetwork(networkName)
          setIsConnected(true)
          
          // Fetch balance
          const bal = await fetchAccountBalance(addressResult.address, networkName)
          setBalance(bal)
        } else {
          setError("Failed to get wallet address. Please try again.")
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to connect to Freighter"
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setPublicKey(null)
    setBalance(null)
    setNetwork(null)
    setIsConnected(false)
    setError(null)
  }, [])

  const walletSignTransaction = useCallback(async (xdr: string, opts?: { networkPassphrase?: string }) => {
    const { signTransaction } = await import("@stellar/freighter-api")
    return signTransaction(xdr, opts ? { networkPassphrase: opts.networkPassphrase } : undefined)
  }, [])

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        publicKey,
        balance,
        network,
        isLoading,
        error,
        isFreighterInstalled,
        connect,
        disconnect,
        refreshBalance,
        signTransaction: walletSignTransaction,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}
