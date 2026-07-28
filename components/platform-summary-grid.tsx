'use client'

import Image from 'next/image'
import { calculateProfit, type PlatformType, type CalculationOptions } from '@/lib/calculations'
import { type CategoryType, platformFees, type PlatformFeeConfig } from '@/config/fees'
import type { ParsedCsvItem } from '@/lib/utils'

interface PlatformSummaryGridProps {
  mode: 'single' | 'bulk'
  costPrice: number
  sellingPrice: number
  category?: CategoryType
  bulkItems?: ParsedCsvItem[]
  selectedPlatform: PlatformType
  onPlatformSelect: (platform: PlatformType) => void
  options?: CalculationOptions
  customFees?: Record<PlatformType, PlatformFeeConfig>
}

const PLATFORMS = [
  { 
    id: 'shopee' as const, 
    label: 'Shopee', 
    logoUrl: '/shopee-icon.png',
    accentColor: 'from-orange-400 to-orange-600',
    accentGlow: 'shadow-[0_0_15px_rgba(232,87,52,0.15)]',
    activeAccent: 'border-orange-500/50 bg-orange-500/10'
  },
  { 
    id: 'lazada' as const, 
    label: 'Lazada', 
    logoUrl: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-UAHhsvWNePsv92I0PYOjz0iTM3VRyk.png',
    accentColor: 'from-blue-400 to-blue-600',
    accentGlow: 'shadow-[0_0_15px_rgba(59,130,246,0.15)]',
    activeAccent: 'border-blue-500/50 bg-blue-500/10'
  },
  { 
    id: 'tiktok' as const, 
    label: 'TikTok Shop', 
    logoUrl: '/tiktok-icon.png',
    accentColor: 'from-purple-400 to-purple-600',
    accentGlow: 'shadow-[0_0_15px_rgba(168,85,247,0.15)]',
    activeAccent: 'border-purple-500/50 bg-purple-500/10'
  },
]

export function PlatformSummaryGrid({
  mode,
  costPrice,
  sellingPrice,
  category = 'fashion',
  bulkItems = [],
  selectedPlatform,
  onPlatformSelect,
  options,
  customFees,
}: PlatformSummaryGridProps) {
  const getMarginColor = (margin: number) => {
    if (margin >= 20) return 'text-emerald-400'
    if (margin >= 10) return 'text-amber-400'
    return 'text-red-400'
  }

  return (
    <div className="w-full grid grid-cols-3 gap-2 md:gap-4 mb-4">
      {PLATFORMS.map((platform) => {
        const isSelected = selectedPlatform === platform.id
        let displayNetProfit = 0
        let displayMargin = 0
        let hasValidData = false

        if (mode === 'single') {
          hasValidData = costPrice > 0 && sellingPrice > 0
          if (hasValidData) {
            const result = calculateProfit(platform.id, costPrice, sellingPrice, options, category, customFees)
            displayNetProfit = result.netProfit
            displayMargin = result.profitMarginPercent
          }
        } else {
          hasValidData = bulkItems.length > 0
          if (hasValidData) {
            let totalRevenue = 0
            let totalNetProfitRaw = 0

            bulkItems.forEach(item => {
              const opts = { ...options, quantity: item.quantity }
              const res = calculateProfit(platform.id, item.costPrice, item.sellingPrice, opts, item.category, customFees)
              const fixedFee = res.fees.fixedOrderFee || 0
              const cleanNetProfit = res.netProfit + fixedFee // add back fixed fee for row level
              totalRevenue += (item.sellingPrice * item.quantity)
              totalNetProfitRaw += cleanNetProfit
            })

            const config = customFees?.[platform.id] ?? platformFees[platform.id]
            let flatFeeToApply = 0
            if (platform.id === 'shopee') {
              flatFeeToApply = options?.exceeds50Orders ? (config.fixedOrderFee || 0) : 0
            } else {
              flatFeeToApply = config.fixedOrderFee || 0
            }

            displayNetProfit = totalNetProfitRaw - flatFeeToApply
            displayMargin = totalRevenue > 0 ? (displayNetProfit / totalRevenue) * 100 : 0
          }
        }

        const marginColor = getMarginColor(displayMargin)

        return (
          <button
            key={platform.id}
            onClick={() => onPlatformSelect(platform.id)}
            className={`relative rounded-2xl p-2 sm:p-4 text-center transition-all duration-300 border overflow-hidden group flex flex-col items-center justify-center ${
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
            {hasValidData ? (
              <div className="space-y-1 sm:space-y-2 font-mono">
                <p className={`text-sm sm:text-2xl font-semibold leading-none ${
                  isSelected 
                    ? platform.id === 'shopee' ? 'text-orange-500' : platform.id === 'lazada' ? 'text-blue-500' : 'text-purple-500' 
                    : marginColor
                }`}>
                  {displayMargin.toFixed(1)}%
                </p>
                <p className={`text-[10px] sm:text-xs font-medium ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
                  ₱{displayNetProfit.toFixed(0)}
                </p>
              </div>
            ) : (
              <p className={`text-sm sm:text-lg font-mono font-semibold ${isSelected ? 'text-foreground' : 'text-muted-foreground'}`}>
                --
              </p>
            )}
          </button>
        )
      })}
    </div>
  )
}
