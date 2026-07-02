import { platformFees, type PlatformType, type CategoryType, type PlatformFeeConfig } from '@/config/fees'

export { type PlatformType, type CategoryType, type PlatformFeeConfig }

// ─── Result ───────────────────────────────────────────────────────────────────

export interface CalculationResult {
  costPrice: number
  sellingPrice: number
  totalFees: number
  netProfit: number
  profitMarginPercent: number
  commissionPercent: number
  isPanicking: boolean  // true when netProfit < 0
  fees: {
    commission: number
    shipping: number
    paymentProcessing: number
    fixedOrderFee: number
    marketing: number
    birTax: number
    voucherDeduction: number
  }
}

// ─── Options ──────────────────────────────────────────────────────────────────

export interface CalculationOptions {
  // Global
  isSpikeDaySale: boolean
  isBirTaxApplicable: boolean
  sellerVoucher: number
  // Shopee-specific
  hasMdvCampaign: boolean
  hasLiveXtra: boolean
  // Lazada-specific
  isLazadaSpa: boolean
  // TikTok-specific
  isBxpSeller: boolean
}

export const DEFAULT_OPTIONS: CalculationOptions = {
  isSpikeDaySale: false,
  isBirTaxApplicable: false,
  sellerVoucher: 0,
  hasMdvCampaign: false,
  hasLiveXtra: false,
  isLazadaSpa: false,
  isBxpSeller: false,
}

// ─── Engine ───────────────────────────────────────────────────────────────────

export function calculateProfit(
  platform: PlatformType,
  costPrice: number,
  sellingPrice: number,
  options: CalculationOptions = DEFAULT_OPTIONS,
  category: CategoryType = 'fashion',
  overrideFees?: Record<PlatformType, PlatformFeeConfig>
): CalculationResult {
  const feesSource = overrideFees ?? platformFees
  const config = feesSource[platform]

  // ── Safety: seller voucher NaN guard ────────────────────────────────
  const voucherDeduction = Math.max(0, Number(options.sellerVoucher) || 0)

  // ── Commission ───────────────────────────────────────────────────────
  let commissionPercent = config.categoryCommission[category]

  // TikTok BXP rebate: subtract before applying
  if (platform === 'tiktok' && options.isBxpSeller && config.tiktokBxpRebatePercent) {
    commissionPercent = Math.max(0, commissionPercent - config.tiktokBxpRebatePercent)
  }

  let commissionFee: number
  if (platform === 'lazada' && options.isLazadaSpa) {
    // Lazada SPA (Promo+): override with flat 4.0% service fee
    commissionPercent = 4.0
    commissionFee = sellingPrice * (commissionPercent / 100)
  } else {
    commissionFee = sellingPrice * (commissionPercent / 100)
    // Lazada hard cap per item (~₱3,500)
    if (platform === 'lazada' && config.lazadaMaxCommissionCap) {
      commissionFee = Math.min(commissionFee, config.lazadaMaxCommissionCap)
    }
  }

  // ── Platform Shipping ────────────────────────────────────────────────
  let shippingFee = sellingPrice * (config.platformShippingPercent / 100)
  if (config.platformShippingCap) {
    shippingFee = Math.min(shippingFee, config.platformShippingCap)
  }

  // ── Payment Processing ───────────────────────────────────────────────
  const paymentProcessing = sellingPrice * (config.paymentProcessingPercent / 100)

  // ── Fixed Per-Order Fee ──────────────────────────────────────────────
  const fixedOrderFee = config.fixedOrderFee

  // ── Marketing / Campaign Fee ─────────────────────────────────────────
  let marketingFee = 0
  const marketingRate = options.isSpikeDaySale
    ? config.marketingProgram.spikeDayPercent
    : config.marketingProgram.percent
  const maxCap = config.marketingProgram.maxCapPerItem

  if (platform === 'shopee') {
    const hasMdv = options.hasMdvCampaign
    const hasLiveXtra = options.hasLiveXtra

    if (hasMdv || hasLiveXtra) {
      // Primary program: full spike-aware rate, capped per item
      const primaryFee = Math.min(sellingPrice * (marketingRate / 100), maxCap)

      if (hasMdv && hasLiveXtra && config.stackedProgramDiscount) {
        // Stacked: secondary program applies at (rate - stackedProgramDiscount), also capped
        const stackedRate = Math.max(0, marketingRate - config.stackedProgramDiscount)
        const secondaryFee = Math.min(sellingPrice * (stackedRate / 100), maxCap)
        marketingFee = primaryFee + secondaryFee
      } else {
        marketingFee = primaryFee
      }
    }
  } else if (options.hasMdvCampaign || options.hasLiveXtra) {
    // Non-Shopee: generic campaign toggle (uses platform's own rate + cap)
    marketingFee = Math.min(sellingPrice * (marketingRate / 100), maxCap)
  }

  // ── Pre-BIR Subtotal ─────────────────────────────────────────────────
  const preBirFees = commissionFee + shippingFee + paymentProcessing + fixedOrderFee + marketingFee

  // ── BIR Withholding Tax (on remittance after all platform fees) ──────
  // Correct order of operations: tax is on what seller actually receives
  const remittanceAfterFees = Math.max(0, sellingPrice - preBirFees)
  const birTaxFee = options.isBirTaxApplicable
    ? remittanceAfterFees * (config.birTaxPercent / 100)
    : 0

  // ── Final Totals ─────────────────────────────────────────────────────
  const totalFees = preBirFees + birTaxFee
  // Voucher: seller absorbs the discount, subtracted from net payout
  const netProfit = sellingPrice - costPrice - totalFees - voucherDeduction
  const profitMarginPercent = sellingPrice > 0 ? (netProfit / sellingPrice) * 100 : 0

  return {
    costPrice,
    sellingPrice,
    totalFees,
    netProfit,
    profitMarginPercent,
    commissionPercent,
    isPanicking: netProfit < 0,
    fees: {
      commission: commissionFee,
      shipping: shippingFee,
      paymentProcessing,
      fixedOrderFee,
      marketing: marketingFee,
      birTax: birTaxFee,
      voucherDeduction,
    },
  }
}
