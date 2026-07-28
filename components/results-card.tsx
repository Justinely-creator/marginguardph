import { useEffect, useState } from 'react'
import { type CalculationResult, type PlatformType, type CategoryType } from '@/lib/calculations'
import { formatPhpCurrency } from '@/lib/currency'

interface ResultsCardProps {
  result: CalculationResult
  itemName: string
  platform: PlatformType
  category: CategoryType
  isPremium?: boolean
}

export function ResultsCard({
  result,
  itemName,
  platform,
  category,
  isPremium = false,
}: ResultsCardProps) {
  const [displayProfit, setDisplayProfit] = useState(0)

  useEffect(() => {
    const target = result.netProfit
    const duration = 700
    const start = performance.now()
    let animationFrameId: number

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayProfit(target * eased)
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(tick)
      }
    }

    animationFrameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animationFrameId)
  }, [result.netProfit])

  const getColorScheme = (margin: number) => {
    if (margin >= 0) {
      return {
        bg: 'bg-gradient-to-b from-card to-secondary/30 border border-border shadow-md',
        badge: 'bg-secondary text-muted-foreground border border-border/60',
        text: 'text-muted-foreground',
        value: 'text-foreground',
      }
    } else {
      return {
        bg: 'bg-red-950/10 border border-red-900/30',
        badge: 'bg-red-900/30 text-red-200 border border-red-800/30',
        text: 'text-red-300/80',
        value: 'text-red-500',
      }
    }
  }

  const getPlatformGlow = () => {
    switch (platform) {
      case 'shopee':
        return 'shadow-[0_0_20px_rgba(232,87,52,0.08)] border border-orange-500/20 bg-orange-950/5 backdrop-blur-sm'
      case 'lazada':
        return 'shadow-[0_0_20px_rgba(59,130,246,0.08)] border border-blue-500/20 bg-blue-950/5 backdrop-blur-sm'
      case 'tiktok':
        return 'shadow-[0_0_20px_rgba(168,85,247,0.08)] border border-purple-500/20 bg-purple-950/5 backdrop-blur-sm'
      default:
        return 'shadow-lg border border-border bg-card'
    }
  }

  const getStatusLabel = (margin: number) => {
    if (margin >= 20) {
      return 'Magandang Tubo ✓'
    } else if (margin >= 10) {
      return 'Payat ang Tubo'
    } else if (margin >= 0) {
      return 'Mababang Tubo'
    } else {
      return 'May Pagkawalan (Lugi)'
    }
  }

  const colors = getColorScheme(result.profitMarginPercent)

  return (
    <div className={`space-y-6 rounded-2xl p-6 ${colors.bg} ${getPlatformGlow()} relative overflow-hidden`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="text-[11px] text-muted-foreground uppercase font-bold tracking-widest">Mabilisang Tubo</div>
          {itemName && (
            <p className="text-xs font-semibold text-muted-foreground/80 mt-1">
              {itemName} · {platform === 'shopee' ? 'Shopee' : platform === 'lazada' ? 'Lazada' : 'TikTok Shop'}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          LIVE
        </div>
      </div>

      {/* Main Profit readouts */}
      <div className="pt-2 relative">
        <p className="font-heading text-5xl font-semibold tracking-tight text-foreground relative inline-block pb-1.5">
          <span className="text-2xl text-muted-foreground mr-1">₱</span>
          {displayProfit.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <div className="absolute bottom-0 left-0 w-32 h-0.5 bg-gradient-to-r from-primary to-transparent" />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dashed border-border/80">
        <div>
          <p className="text-[10.5px] font-bold text-muted-foreground/85 uppercase tracking-wider mb-1">
            Margin %
          </p>
          <p className="text-xl font-bold font-mono text-primary">
            {result.profitMarginPercent.toFixed(1)}%
          </p>
        </div>
        <div>
          <p className="text-[10.5px] font-bold text-muted-foreground/85 uppercase tracking-wider mb-1">
            Kailangang Ibenta (Break-even)
          </p>
          <p className="text-xl font-bold font-mono text-foreground">
            {formatPhpCurrency(result.totalFees)}
          </p>
        </div>
      </div>

      {/* PRO INSIGHTS */}
      <div className="border-t border-dashed border-border/80 pt-4 mt-2 relative">
        <div className="flex items-center gap-2 mb-3">
          <span className="font-mono text-[9px] font-bold tracking-widest bg-gradient-to-r from-primary to-[#B87A22] text-[#1A1002] px-1.5 py-0.5 rounded">
            PRO
          </span>
          <span className="text-[11px] font-bold tracking-wider uppercase text-muted-foreground">
            Deeper Insights
          </span>
        </div>
        
        {isPremium ? (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-secondary/40 rounded-xl p-3 border border-border">
              <p className="text-[9.5px] text-muted-foreground mb-1 leading-tight">Benta para sa ₱1k Kita</p>
              <p className="text-xs font-semibold text-foreground font-mono">
                {result.netProfit > 0 ? `${Math.ceil(1000 / result.netProfit)} units` : 'N/A'}
              </p>
            </div>
            <div className="bg-secondary/40 rounded-xl p-3 border border-border">
              <p className="text-[9.5px] text-muted-foreground mb-1 leading-tight">Max Ads Spend (ACoS)</p>
              <p className="text-xs font-semibold text-foreground font-mono">
                {result.sellingPrice > 0 ? ((result.netProfit / result.sellingPrice) * 100).toFixed(1) + '%' : '0%'}
              </p>
            </div>
            <div className="bg-secondary/40 rounded-xl p-3 border border-border">
              <p className="text-[9.5px] text-muted-foreground mb-1 leading-tight">Return on Investment (ROI)</p>
              <p className="text-xs font-semibold text-foreground font-mono">
                {result.costPrice > 0 ? ((result.netProfit / result.costPrice) * 100).toFixed(1) + '%' : '∞'}
              </p>
            </div>
            <div className="bg-secondary/40 rounded-xl p-3 border border-border">
              <p className="text-[9.5px] text-muted-foreground mb-1 leading-tight">Max Pwedeng I-discount</p>
              <p className="text-xs font-semibold text-foreground font-mono">
                {result.netProfit > 0 ? formatPhpCurrency(result.netProfit) : '₱0.00'}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative h-12 w-full flex items-center justify-center overflow-hidden rounded-xl bg-secondary/20 border border-border/40">
            {/* Blurred background pattern */}
            <div className="absolute inset-0 flex gap-2 p-2 blur-[3px] opacity-40 select-none pointer-events-none">
              <div className="flex-1 bg-secondary/60 rounded-md"></div>
              <div className="flex-1 bg-secondary/60 rounded-md"></div>
              <div className="flex-1 bg-secondary/60 rounded-md"></div>
            </div>
            
            {/* Lock CTA */}
            <div className="absolute z-10 flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-card border border-border flex items-center justify-center text-[10px] shadow-sm">
                🔒
              </div>
              <button 
                type="button"
                onClick={() => {
                  const event = new CustomEvent('trigger-premium-modal')
                  window.dispatchEvent(event)
                }}
                className="font-sans text-[11px] font-bold text-[#1A1002] bg-gradient-to-r from-primary to-[#F0C169] px-4 py-1.5 rounded-full shadow-md shadow-primary/10 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
              >
                I-unlock ang Pro Insights
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
