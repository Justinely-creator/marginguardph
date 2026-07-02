import { type CalculationResult, type PlatformType, type CategoryType } from '@/lib/calculations'
import { categoryLabels, platformFees } from '@/config/fees'

interface FeeBreakdownProps {
  result: CalculationResult
  platform: PlatformType
  category: CategoryType
}

const platformNames: Record<PlatformType, string> = {
  shopee: 'Shopee',
  lazada: 'Lazada',
  tiktok: 'TikTok Shop',
}

export function FeeBreakdown({ result, platform, category }: FeeBreakdownProps) {
  const commissionRate = result.commissionPercent
  const categoryName = categoryLabels[category]
  const feeItems = [
    {
      label: 'Presyong Benta',
      amount: result.sellingPrice,
      type: 'income',
    },
    {
      label: 'Presyong Gastos',
      amount: -result.costPrice,
      type: 'expense',
    },
    {
      label: `Commission (${categoryName} — ${commissionRate.toFixed(2)}%)`,
      amount: -result.fees.commission,
      type: 'expense',
    },
  ]

  if (result.fees.shipping > 0) {
    feeItems.push({
      label: 'Platform Shipping Fee',
      amount: -result.fees.shipping,
      type: 'expense',
    })
  }

  if (result.fees.paymentProcessing > 0) {
    feeItems.push({
      label: 'Payment Processing',
      amount: -result.fees.paymentProcessing,
      type: 'expense',
    })
  }

  if (result.fees.serviceCharge > 0) {
    feeItems.push({
      label: 'Service Charge',
      amount: -result.fees.serviceCharge,
      type: 'expense',
    })
  }

  if (result.fees.marketing > 0) {
    feeItems.push({
      label: 'Mega Campaign Fee',
      amount: -result.fees.marketing,
      type: 'expense',
    })
  }

  if (result.fees.birTax > 0) {
    feeItems.push({
      label: 'BIR Tax (0.5%)',
      amount: -result.fees.birTax,
      type: 'expense',
    })
  }

  return (
    <div className="space-y-3 rounded-lg bg-muted/60 p-4">
      <p className="text-xs font-bold text-foreground uppercase tracking-wider mb-4">Breakdown ng Bayad</p>
      <div className="space-y-3">
        {feeItems.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">{item.label}</span>
            <span
              className={`text-sm font-bold ${
                item.type === 'income'
                  ? 'text-emerald-500'
                  : 'text-foreground'
              }`}
            >
              {item.type === 'income' ? '+' : '-'}₱{Math.abs(item.amount).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="border-t border-border/50 pt-3 mt-3 flex items-center justify-between">
        <span className="text-sm font-bold text-foreground">Netong Tubo</span>
        <span className="text-2xl font-black text-primary">₱{result.netProfit.toFixed(2)}</span>
      </div>
    </div>
  )
}
