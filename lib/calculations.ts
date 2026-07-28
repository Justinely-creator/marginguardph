import { platformFees, type PlatformType, type CategoryType, type PlatformFeeConfig } from '@/config/fees'

export { type PlatformType, type CategoryType, type PlatformFeeConfig }

export type SellerTierType = 'marketplace' | 'preferred' | 'mall'

// ─── Result ───────────────────────────────────────────────────────────────────

export interface CalculationResult {
  costPrice: number
  sellingPrice: number
  totalFees: number
  netProfit: number
  profitMarginPercent: number
  commissionPercent: number
  isPanicking: boolean
  fees: {
    commission: number
    shipping: number
    paymentProcessing: number
    bnplSurcharge: number
    fixedOrderFee: number
    marketing: number
    edlpDeduction: number
    coinsDeduction: number
    birTax: number
    voucherDeduction: number
    externalCost: number
    shopeeGrowthSupportFee?: number   // NEW: Mandatory May 2026
    tiktokOrderProcessingFee?: number
    tiktokSellerGrowthFee?: number
    lazadaOrderProcessingFee?: number
  }
}

// ─── Options ──────────────────────────────────────────────────────────────────

export interface CalculationOptions {
  quantity: number
  sellerTier: SellerTierType
  usesPayLater: boolean
  isSpikeDaySale: boolean
  isBirTaxApplicable: boolean
  sellerVoucher: number
  externalCost: number
  exceeds50Orders: boolean
  
  hasFss: boolean
  hasCcb: boolean
  
  isLazadaSpa: boolean
  hasEdlp: boolean
  hasCoinsProgram: boolean
  
  isBxpSeller: boolean
}

export const DEFAULT_OPTIONS: CalculationOptions = {
  quantity: 1,
  sellerTier: 'marketplace',
  usesPayLater: false,
  isSpikeDaySale: false,
  isBirTaxApplicable: false,
  sellerVoucher: 0,
  externalCost: 0,
  exceeds50Orders: true,
  hasFss: false,
  hasCcb: false,
  isLazadaSpa: false,
  hasEdlp: false,
  hasCoinsProgram: false,
  isBxpSeller: false,
}

// ─── Engine ───────────────────────────────────────────────────────────────────

export function calculateProfit(
  platform: PlatformType,
  unitCostPrice: number,
  unitSellingPrice: number,
  options: CalculationOptions = DEFAULT_OPTIONS,
  category: CategoryType = 'fashion',
  overrideFees?: Record<PlatformType, PlatformFeeConfig>
): CalculationResult {
  const feesSource = overrideFees ?? platformFees
  const config = feesSource[platform]

  const qty = Math.max(1, options.quantity || 1)
  const totalSellingPrice = unitSellingPrice * qty
  const totalCostPrice = unitCostPrice * qty
  
  const voucherDeduction = Math.max(0, Number(options.sellerVoucher) || 0) * qty
  const externalCost = Math.max(0, Number(options.externalCost) || 0) * qty

  // ── Commission ───────────────────────────────────────────────────────
  let commissionPercent = config.categoryCommission[category]
  if (options.sellerTier === 'mall' && config.mallCategoryCommission) {
    commissionPercent = config.mallCategoryCommission[category] ?? commissionPercent
  }

  // TikTok BXP rebate: subtract before applying
  if (platform === 'tiktok' && options.isBxpSeller && config.tiktokBxpRebatePercent) {
    commissionPercent = Math.max(0, commissionPercent - config.tiktokBxpRebatePercent)
  }

  let commissionFee: number
  if (platform === 'lazada' && options.isLazadaSpa) {
    // Lazada SPA (Promo+): override with flat 4.0% service fee
    commissionPercent = 4.0
    commissionFee = totalSellingPrice * (commissionPercent / 100)
  } else {
    commissionFee = totalSellingPrice * (commissionPercent / 100)
    // Lazada hard cap per item (~₱3,500)
    if (platform === 'lazada' && config.lazadaMaxCommissionCap) {
      commissionFee = Math.min(commissionFee, config.lazadaMaxCommissionCap * qty)
    }
  }

  // ── Platform Shipping ────────────────────────────────────────────────
  let shippingPercent = config.platformShippingPercent
  if (platform === 'shopee' && options.sellerTier === 'mall') {
    shippingPercent = 4.48
  }
  let shippingFee = totalSellingPrice * (shippingPercent / 100)
  if (config.platformShippingCap) {
    // Shipping fee capped ONCE per order block
    shippingFee = Math.min(shippingFee, config.platformShippingCap)
  }

  // ── Payment Processing & BNPL ────────────────────────────────────────
  const buyerCheckoutSubtotal = Math.max(0, totalSellingPrice - voucherDeduction)
  const paymentProcessing = buyerCheckoutSubtotal * (config.paymentProcessingPercent / 100)
  
  let bnplSurcharge = 0
  if (options.usesPayLater && config.spayLaterPercent) {
    bnplSurcharge = buyerCheckoutSubtotal * (config.spayLaterPercent / 100)
  }

  // ── Fixed Per-Order Fee ──────────────────────────────────────────────
  let fixedOrderFee = 0
  if (platform === 'shopee' && options.exceeds50Orders === false) {
    fixedOrderFee = 0
  } else {
    // Applied exactly ONCE per full order array calculation block
    fixedOrderFee = config.fixedOrderFee || 0
  }

  // ── Marketing / Campaign Fee ─────────────────────────────────────────
  let marketingFee = 0
  const baseRate = options.isSpikeDaySale
    ? config.marketingProgram.spikeDayPercent
    : config.marketingProgram.percent
  const maxCap = config.marketingProgram.maxCapPerItem * qty

  if (platform === 'shopee') {
    const hasFss = options.hasFss
    const hasCcb = options.hasCcb

    if (hasFss || hasCcb) {
      const primaryFee = Math.min(totalSellingPrice * (baseRate / 100), maxCap)
      if (hasFss && hasCcb && config.stackedProgramDiscount) {
        const stackedRate = Math.max(0, baseRate - config.stackedProgramDiscount)
        const secondaryFee = Math.min(totalSellingPrice * (stackedRate / 100), maxCap)
        marketingFee = primaryFee + secondaryFee
      } else {
        marketingFee = primaryFee
      }
    }
  } else if (platform === 'lazada') {
    // Currently no explicit Free Shipping Max toggle for Lazada in the UI.
    // If added later, it should use its own `hasLazadaFsMax` option instead of `hasFss`.
    marketingFee = 0
  } else if (platform === 'tiktok') {
    // Currently no explicit Free Shipping Program toggle for TikTok in the UI.
    // If added later, it should use its own `hasTiktokFsp` option instead of `hasFss`.
    marketingFee = 0
  }

  // ── Lazada Specific Campaign Deductions ──────────────────────────────
  let edlpDeduction = 0
  let coinsDeduction = 0
  let lazadaOrderProcessingFee = 0
  if (platform === 'lazada') {
    lazadaOrderProcessingFee = 5.0
    if (options.hasEdlp && config.lazadaEdlpPercent) {
      edlpDeduction = totalSellingPrice * (config.lazadaEdlpPercent / 100)
    }
    if (options.hasCoinsProgram && config.lazadaCoinsPercent) {
      coinsDeduction = totalSellingPrice * (config.lazadaCoinsPercent / 100)
    }
  }

  // ── TikTok Specific Fees ─────────────────────────────────────────────
  let tiktokOrderProcessingFee = 0
  let tiktokSellerGrowthFee = 0
  if (platform === 'tiktok') {
    tiktokOrderProcessingFee = 3.0
    if (category === 'fashion') {
      tiktokSellerGrowthFee = totalSellingPrice * 0.015
    }
  }

  // ── Shopee Seller Growth Support Fee (NEW: mandatory May 11, 2026) ──
  // Approx 1.0%–1.5% per completed order; category-specific.
  // New sellers exempt for first 90 days. Using floor estimate of 1.0%.
  // CCB (Coins Cashback) is now FREE as of May 2026 — removed from deductions.
  let shopeeGrowthSupportFee = 0
  if (platform === 'shopee' && config.shopeeGrowthSupportFeePercent) {
    shopeeGrowthSupportFee = totalSellingPrice * (config.shopeeGrowthSupportFeePercent / 100)
  }

  // ── Pre-BIR Subtotal ─────────────────────────────────────────────────
  const preBirFees = commissionFee + shippingFee + paymentProcessing + bnplSurcharge + fixedOrderFee + marketingFee + edlpDeduction + coinsDeduction + tiktokSellerGrowthFee + shopeeGrowthSupportFee

  // ── BIR Withholding Tax (0.5% on Gross Remittance Baseline) ──────────
  const grossRemittanceBaseline = buyerCheckoutSubtotal
  const birTaxFee = options.isBirTaxApplicable
    ? grossRemittanceBaseline * (config.birTaxPercent / 100)
    : 0

  // ── Final Totals ─────────────────────────────────────────────────────
  const totalPlatformFees = preBirFees + birTaxFee
  
  // True Net Profit = Gross Revenue - Total Platform Fees (includes BIR) - Total Product Cost - Total External Costs - Total Vouchers
  const netProfit = totalSellingPrice - totalPlatformFees - totalCostPrice - externalCost - voucherDeduction
  
  const profitMarginPercent = totalSellingPrice > 0 ? (netProfit / totalSellingPrice) * 100 : 0

  return {
    costPrice: totalCostPrice,
    sellingPrice: totalSellingPrice,
    totalFees: totalPlatformFees,
    netProfit,
    profitMarginPercent,
    commissionPercent,
    isPanicking: netProfit < 0,
    fees: {
      commission: commissionFee,
      shipping: shippingFee,
      paymentProcessing,
      bnplSurcharge,
      fixedOrderFee,
      marketing: marketingFee,
      edlpDeduction,
      coinsDeduction,
      birTax: birTaxFee,
      voucherDeduction,
      externalCost,
      shopeeGrowthSupportFee,
      tiktokOrderProcessingFee,
      tiktokSellerGrowthFee,
      lazadaOrderProcessingFee,
    },
  }
}
