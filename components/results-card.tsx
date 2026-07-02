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
    if (margin >= 20) {
      return {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        badge: 'bg-emerald-500 text-white',
        text: 'text-emerald-900',
        value: 'text-emerald-600',
      }
    } else if (margin >= 10) {
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        badge: 'bg-amber-500 text-white',
        text: 'text-amber-900',
        value: 'text-amber-600',
      }
    } else {
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        badge: 'bg-red-500 text-white',
        text: 'text-red-900',
        value: 'text-red-600',
      }
    }
  }

  const getPlatformGlow = () => {
    switch (platform) {
      case 'shopee':
        return 'shadow-[0_0_20px_rgba(249,115,22,0.3)] border-2 border-orange-300'
      case 'lazada':
        return 'shadow-[0_0_20px_rgba(99,102,241,0.3)] border-2 border-blue-300'
      case 'tiktok':
        return 'shadow-[0_0_20px_rgba(236,72,153,0.3)] border-2 border-pink-300'
      default:
        return 'shadow-lg'
    }
  }

  const getStatusLabel = (margin: number) => {
    if (margin >= 20) {
      return 'Magandang Tubo ✓'
    } else if (margin >= 10) {
      return 'Payat ang Tubo'
    } else {
      return 'May Pagkawalan'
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
