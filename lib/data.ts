export const XLM_RATE = 0.11

export const CREATORS = [
  {
    id: 1,
    name: "Marques Brownlee",
    handle: "mkbhd",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=mkbhd&backgroundColor=0A0E1A",
    platform: "youtube" as const,
    subscribers: "18.4M",
    totalTips: 2400,
    totalXLM: 18400,
    bio: "Tech reviewer, YouTuber, and professional frisbee player.",
    verified: true,
    walletAddress: "GB4CQVEDV5W4TATIBT7JUKKPN4EFSABK5NSVCQ2CQV7KMYFCABNF6WKR",
  },
  {
    id: 2,
    name: "Veritasium",
    handle: "veritasium",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=veritasium&backgroundColor=0A0E1A",
    platform: "youtube" as const,
    subscribers: "15.2M",
    totalTips: 1850,
    totalXLM: 12300,
    bio: "Science videos exploring counterintuitive ideas.",
    verified: true,
    walletAddress: "GB4CQVEDV5W4TATIBT7JUKKPN4EFSABK5NSVCQ2CQV7KMYFCABNF6WKR",
  },
  {
    id: 3,
    name: "Linus Tech Tips",
    handle: "linustechtips",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=linus&backgroundColor=0A0E1A",
    platform: "youtube" as const,
    subscribers: "15.8M",
    totalTips: 3200,
    totalXLM: 24500,
    bio: "Tech tips, unboxings, and honest reviews.",
    verified: true,
    walletAddress: "GB4CQVEDV5W4TATIBT7JUKKPN4EFSABK5NSVCQ2CQV7KMYFCABNF6WKR",
  },
  {
    id: 4,
    name: "Matt D'Avella",
    handle: "mattdavella",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=matt&backgroundColor=0A0E1A",
    platform: "youtube" as const,
    subscribers: "3.8M",
    totalTips: 980,
    totalXLM: 8200,
    bio: "Filmmaker and minimalist exploring what it means to live well.",
    verified: true,
    walletAddress: "GB4CQVEDV5W4TATIBT7JUKKPN4EFSABK5NSVCQ2CQV7KMYFCABNF6WKR",
  },
  {
    id: 5,
    name: "Casey Neistat",
    handle: "caseyneistat",
    avatar: "https://api.dicebear.com/7.x/notionists/svg?seed=casey&backgroundColor=0A0E1A",
    platform: "twitter" as const,
    subscribers: "12.5M",
    totalTips: 1560,
    totalXLM: 15800,
    bio: "NYC storyteller. Creating chaos.",
    verified: true,
    walletAddress: "GB4CQVEDV5W4TATIBT7JUKKPN4EFSABK5NSVCQ2CQV7KMYFCABNF6WKR",
  },
]

export type Creator = (typeof CREATORS)[0]

export const INITIAL_TIP_FEED = [
  { id: 1, tipper: "alex", creator: "mkbhd", amount: 5, time: 2 },
  { id: 2, tipper: "Anonymous", creator: "veritasium", amount: 0.1, time: 15 },
  { id: 3, tipper: "sarah_dev", creator: "linustechtips", amount: 1, time: 28 },
  { id: 4, tipper: "tech_fan", creator: "mattdavella", amount: 0.5, time: 45 },
  { id: 5, tipper: "Anonymous", creator: "mkbhd", amount: 0.01, time: 62 },
]

export type TipFeedItem = (typeof INITIAL_TIP_FEED)[0]

export const TIP_AMOUNTS = [0.01, 0.1, 0.5, 1, 5]

// Utility functions
export function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + "M"
  if (num >= 1000) return (num / 1000).toFixed(1) + "K"
  return num.toString()
}

export function formatXLM(amount: number): string {
  if (amount < 0.01) return amount.toFixed(5)
  if (amount < 1) return amount.toFixed(2)
  return amount.toFixed(2)
}

export function formatUSD(xlm: number): string {
  const usd = xlm * XLM_RATE
  if (usd < 0.01) return `$${usd.toFixed(4)}`
  return `$${usd.toFixed(2)}`
}

export function truncateWallet(wallet: string): string {
  return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`
}

export function formatTimeAgo(seconds: number): string {
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  return `${Math.floor(seconds / 3600)}h ago`
}
