import { type CalculationResult, type PlatformType, type CategoryType } from '@/lib/calculations'
import { formatPhpCurrency } from '@/lib/currency'

interface ResultsCardProps {
  result: CalculationResult
  itemName: string
  platform: PlatformType
  category: CategoryType
}

export function ResultsCard({
  result,
  itemName,
  platform,
  category,
}: ResultsCardProps) {
  const getColorScheme = (margin: number) => {
    if (margin >= 0) {
      return {
        bg: 'bg-zinc-900 border border-zinc-800',
        border: 'border-zinc-800',
        badge: 'bg-zinc-800 text-zinc-300 border border-zinc-700',
        text: 'text-zinc-400',
        value: 'text-zinc-50',
      }
    } else {
      return {
        bg: 'bg-red-950/10 border border-red-900/30',
        border: 'border-red-900/30',
        badge: 'bg-red-900/40 text-red-200 border border-red-800/30',
        text: 'text-red-300',
        value: 'text-red-500',
      }
    }
  }

  const getPlatformGlow = () => {
    switch (platform) {
      case 'shopee':
        return 'shadow-[0_0_20px_rgba(249,115,22,0.15)] border border-orange-500/20 bg-orange-950/5 backdrop-blur-sm'
      case 'lazada':
        return 'shadow-[0_0_20px_rgba(99,102,241,0.15)] border border-blue-500/20 bg-blue-950/5 backdrop-blur-sm'
      case 'tiktok':
        return 'shadow-[0_0_20px_rgba(236,72,153,0.15)] border border-pink-500/20 bg-pink-950/5 backdrop-blur-sm'
      default:
        return 'shadow-lg border border-zinc-800 bg-zinc-900'
    }
  }

  const getStatusLabel = (margin: number) => {
    if (margin >= 20) {
  return 'Magandang Tubo ✓'   // Healthy / Great Margin (>= 20%)
    } else if (margin >= 10) {
      return 'Katamtamang Tubo'   // Decent / Moderate Margin (10% to 19.9%)
    } else if (margin > 0) {
      return 'Payat ang Tubo'     // Thin / Narrow Margin (0.1% to 9.9%) -> Triggers for your 7.2%!
    } else {
      return 'May Pagkawalan'     // True Financial Loss (<= 0%)
    }
  }

  const colors = getColorScheme(result.profitMarginPercent)

  return (
    <div
      className={`space-y-4 rounded-xl ${colors.bg} p-6 ${getPlatformGlow()}`}
    >
      {/* Status Badge */}
      <div className={`inline-block rounded-full ${colors.badge} px-4 py-2 text-xs font-bold tracking-wide`}>
        {getStatusLabel(result.profitMarginPercent)}
      </div>

      {/* Main Results */}
      <div className="space-y-4">
        {/* Item Name */}
        {itemName && (
          <p className={`text-sm font-medium ${colors.text}`}>{itemName}</p>
        )}

        {/* Net Profit */}
        <div className="pt-2">
          <p className={`text-xs font-medium mb-2 ${colors.text} opacity-80`}>
            Netong Tubo (Net Profit)
          </p>
          <p className={`text-5xl font-black tracking-tight ${colors.value}`}>
            {formatPhpCurrency(result.netProfit)}
          </p>
        </div>

        {/* Profit Margin */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-current border-opacity-10">
          <div>
            <p className={`text-xs font-bold mb-2 ${colors.text} opacity-80`}>
              Margin %
            </p>
            <p className={`text-2xl font-bold ${colors.value}`}>
              {result.profitMarginPercent.toFixed(1)}%
            </p>
          </div>
          <div>
            <p className={`text-xs font-bold mb-2 ${colors.text} opacity-80`}>
              Kabuuang Bayad
            </p>
            <p className={`text-2xl font-bold ${colors.value}`}>
              {formatPhpCurrency(result.totalFees)}
            </p>
          </div>
        </div>
      </div>

    </div>
  )
}
