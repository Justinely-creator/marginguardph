'use client'

import Image from 'next/image'
import { calculateProfit, type PlatformType, type CalculationOptions } from '@/lib/calculations'

interface PlatformSummaryGridProps {
  costPrice: number
  sellingPrice: number
  selectedPlatform: PlatformType
  onPlatformSelect: (platform: PlatformType) => void
  options?: CalculationOptions
}

const PLATFORMS = [
  { 
    id: 'shopee' as const, 
    label: 'Shopee', 
    logoUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-b9JvLIB9dUMgSyVIOYDBls1Walejo1.png',
    accentColor: 'from-orange-400 to-orange-600',
    accentGlow: 'shadow-[0_0_15px_rgba(249,115,22,0.15)]',
    activeAccent: 'bg-orange-500/10 border-orange-500/30 backdrop-blur-md'
  },
  { 
    id: 'lazada' as const, 
    label: 'Lazada', 
    logoUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-UAHhsvWNePsv92I0PYOjz0iTM3VRyk.png',
    accentColor: 'from-purple-400 via-blue-500 to-purple-600',
    accentGlow: 'shadow-[0_0_15px_rgba(139,92,246,0.15)]',
    activeAccent: 'bg-purple-500/10 border-purple-500/30 backdrop-blur-md'
  },
  { 
    id: 'tiktok' as const, 
    label: 'TikTok Shop', 
    logoUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-1AKH9ekbvB8WsfVBKeKkIG8puyAkgL.png',
    accentColor: 'from-pink-500 via-rose-500 to-black',
    accentGlow: 'shadow-[0_0_15px_rgba(236,72,153,0.15)]',
    activeAccent: 'bg-pink-500/10 border-pink-500/30 backdrop-blur-md'
  },
]

export function PlatformSummaryGrid({
  costPrice,
  sellingPrice,
  selectedPlatform,
  onPlatformSelect,
  options,
}: PlatformSummaryGridProps) {
  const getMarginColor = (margin: number) => {
    if (margin >= 20) return 'text-emerald-400'
    if (margin >= 10) return 'text-amber-400'
    return 'text-red-400'
  }

  return (
    <div className="w-full grid grid-cols-3 gap-2 md:gap-4 mb-8">
      {PLATFORMS.map((platform) => {
        const result = calculateProfit(platform.id, costPrice, sellingPrice, options)
        const isSelected = selectedPlatform === platform.id
        const marginColor = getMarginColor(result.profitMarginPercent)

        return (
          <button
            key={platform.id}
            onClick={() => onPlatformSelect(platform.id)}
            className={`relative rounded-xl p-2 sm:p-4 text-center transition-all duration-300 border-2 overflow-hidden group flex flex-col items-center justify-center ${
              isSelected
                ? `${platform.activeAccent} ${platform.accentGlow} backdrop-blur-sm`
                : 'bg-card border-border hover:border-muted-foreground/40 hover:bg-muted/20'
            }`}
          >
            {/* Gradient accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${platform.accentColor} ${isSelected ? 'opacity-100' : 'opacity-50 group-hover:opacity-75'} transition-opacity`} />

            {/* Logo Icon */}
            <div className="mb-3 flex justify-center">
              <div className="relative w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center">
                <Image
                  src={platform.logoUrl}
                  alt={platform.label}
                  width={48}
                  height={48}
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            {/* Label */}
            <p className={`text-xs sm:text-sm font-bold mb-2 sm:mb-3 leading-tight ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
              {platform.label}
            </p>

            {/* Stats */}
            {costPrice > 0 && sellingPrice > 0 ? (
              <div className="space-y-1 sm:space-y-2">
                <p className={`text-sm sm:text-2xl font-black leading-none ${isSelected ? 'text-foreground' : marginColor}`}>
                  {result.profitMarginPercent.toFixed(1)}%
                </p>
                <p className={`text-[10px] sm:text-xs font-semibold ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
                  ₱{result.netProfit.toFixed(0)}
                </p>
              </div>
            ) : (
              <p className={`text-sm sm:text-lg font-semibold ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
                --
              </p>
            )}
          </button>
        )
      })}
    </div>
  )
}
