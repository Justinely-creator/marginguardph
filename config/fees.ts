// ─────────────────────────────────────────────────────────────────────────────
// MarginGuard PH — Platform Fee Configuration
// ─────────────────────────────────────────────────────────────────────────────
// DATA PROVENANCE & VERIFICATION LOG
//
// These rates are approximations compiled from publicly available sources.
// Platform fee structures change frequently. Always verify your specific
// category rates in your Seller Centre before making pricing decisions.
//
// Last research pass: July 6, 2026
//
// Sources consulted:
//   • Shopee PH Seller Centre (May 11, 2026 fee restructure announcement)
//   • shopeefeecalculatorph.com (updated June 2026)
//   • TikTok Shop Seller Centre PH (category commission table, Jan 2025 update)
//   • Lazada Seller Centre PH (commission table, accessed via third-party trackers)
//   • duoke.com, digitalinasia.com (cross-reference)
//
// IMPORTANT CHANGES AS OF 2026:
//   • Shopee abolished Coins Cashback (CCB) fee on May 11, 2026 — now FREE
//   • Shopee added mandatory "Seller Growth Support Fee" (~1.0%–1.5%) May 2026
//   • Shopee Marketplace commission now cited at 8.50%–10.50% range
//   • TikTok Shop order processing fee dropped to ₱3 (local sellers, Dec 2025)
//   • Lazada commission: 4%–10% range depending on category and tier
// ─────────────────────────────────────────────────────────────────────────────

export type PlatformType = 'shopee' | 'lazada' | 'tiktok'

export type CategoryType =
  | 'fashion'               // Clothing, Shoes, Bags, Accessories
  | 'electronics'           // Gadgets, Mobile Phones, Laptops, Appliances
  | 'beauty'                // Skincare, Cosmetics, Personal Care
  | 'home_living'           // Furniture, Decor, Tools & Hardware
  | 'groceries'             // Food, Beverages, Packaged Goods
  | 'mom_baby'              // Baby Clothes, Diapers, Maternity
  | 'pet_supplies'          // Pet Food, Litter, Pet Accessories
  | 'hobbies_collectibles'  // Toys, Figurines, Sports Gear, Books & Media
  | 'automotive'            // Motorcycle parts, Car care, Tools
  | 'others'                // General bucket for everything else

export const categoryLabels: Record<CategoryType, string> = {
  fashion:              'Fashion & Apparel',
  electronics:          'Electronics & Gadgets',
  beauty:               'Health & Beauty',
  home_living:          'Home & Living',
  groceries:            'Groceries & Food',
  mom_baby:             'Mom & Baby',
  pet_supplies:         'Pet Supplies',
  hobbies_collectibles: 'Hobbies, Toys & Media',
  automotive:           'Automotive & Motorcycle',
  others:               'General / Other Categories',
}

export interface MarketingProgramConfig {
  percent: number
  spikeDayPercent: number  // Spike Day (Double-Day / Payday) adjusted rate
  maxCapPerItem: number    // Per-unit cap in PHP
}

export interface PlatformFeeConfig {
  categoryCommission: Record<CategoryType, number>
  mallCategoryCommission?: Record<CategoryType, number>
  platformShippingPercent: number
  platformShippingCap?: number
  paymentProcessingPercent: number
  spayLaterPercent?: number
  fixedOrderFee: number
  marketingProgram: MarketingProgramConfig
  birTaxPercent: number
  stackedProgramDiscount?: number
  lazadaMaxCommissionCap?: number
  lazadaEdlpPercent?: number
  lazadaCoinsPercent?: number
  tiktokBxpRebatePercent?: number
  tiktokGrowthFeePercent?: number
  // NEW: Shopee Seller Growth Support Fee (mandatory, May 2026)
  shopeeGrowthSupportFeePercent?: number
  // Data provenance metadata
  _lastVerified?: string
  _source?: string
}

export const platformFees: Record<PlatformType, PlatformFeeConfig> = {

  // ── SHOPEE PHILIPPINES ─────────────────────────────────────────────────────
  // Commission range (Marketplace): 8.50%–10.50% per category
  // Commission range (Mall): 6.12%–11.08% per category
  // Seller Growth Support Fee: ~1.0%–1.5% mandatory (added May 11, 2026)
  // Coins Cashback (CCB): ABOLISHED May 11, 2026 — now free, removed from calc
  // Transaction fee: 2.24% (VAT-inclusive)
  // FSS (Free Shipping Special): Optional, ~4.0% entry rate, capped ₱200/item
  // Fixed order fee: ₱5.00 (waived for sellers under 50 orders/month)
  // Source: Shopee Seller Centre PH, May 2026 restructure
  shopee: {
    categoryCommission: {
      fashion:              10.50,  // Marketplace — upper range of cited 8.5%–10.5%
      electronics:           8.50,  // Marketplace — electronics typically lower tier
      beauty:               10.00,  // Marketplace — health/beauty high commission
      home_living:           9.00,  // Marketplace — mid range
      groceries:             8.50,  // Marketplace — food/grocery lower tier
      mom_baby:              9.00,  // Marketplace — mid range
      pet_supplies:          9.00,  // Marketplace — mid range
      hobbies_collectibles:  8.50,  // Marketplace — toys/hobby mid range
      automotive:            8.50,  // Marketplace — automotive mid range
      others:                9.00,  // Marketplace — general bucket
    },
    mallCategoryCommission: {
      fashion:              11.08,  // Mall — sourced from shopeefeecalculatorph.com June 2026
      electronics:           6.12,  // Mall — lower commission for electronics
      beauty:               11.00,  // Mall — beauty high commission
      home_living:           9.00,  // Mall
      groceries:             7.00,  // Mall
      mom_baby:             10.00,  // Mall
      pet_supplies:          9.50,  // Mall
      hobbies_collectibles:  8.50,  // Mall
      automotive:            9.00,  // Mall
      others:                9.50,  // Mall
    },
    // NOTE: Shipping fee is seller-configured on Shopee. The 5.6% figure
    // represents a common "Shopee-subsidized shipping" program rate used
    // as a planning estimate. Actual amount varies by courier and weight.
    platformShippingPercent: 5.6,
    platformShippingCap: 100,
    paymentProcessingPercent: 2.24,   // Confirmed 2.24% VAT-inclusive, 2026
    spayLaterPercent: 1.5,            // SPayLater surcharge
    fixedOrderFee: 5,                 // ₱5 per completed order (waivable <50 orders/mo)
    marketingProgram: {
      percent: 4.0,                   // FSS / optional campaign entry rate
      spikeDayPercent: 5.0,           // Spike Day (Double-Day / Payday) rate
      maxCapPerItem: 200,             // FSS fee cap per item (MDV program)
    },
    birTaxPercent: 0.5,               // RR 16-2023: 0.5% on gross if >₱500k annual
    stackedProgramDiscount: 0,        // CCB abolished May 2026; stacking discount removed
    // NEW: Mandatory Seller Growth Support Fee (May 11, 2026)
    // Exact % is category-specific. Using 1.0% as conservative floor estimate.
    // New sellers exempt for first 90 days from first listing.
    shopeeGrowthSupportFeePercent: 1.0,
    _lastVerified: 'July 2026',
    _source: 'Shopee Seller Centre PH + shopeefeecalculatorph.com (June 2026)',
  },

  // ── LAZADA PHILIPPINES ────────────────────────────────────────────────────
  // Commission range (Marketplace): 4%–8% by category (contested; login-walled)
  // Commission range (LazMall): 6%–10% by category
  // Payment processing: 2.24%
  // Fixed order fee: ₱5.00 per order (unconditional)
  // EDLP: +2.0% optional campaign fee
  // Coins Program: +2.0% optional deduction
  // SPA (Promo+): overrides commission with flat 4.0% service fee
  // NOTE: Lazada commission tables sit behind seller login. Rates below are
  // best-available estimates from cross-referenced tracker sites. Treat as
  // planning estimates — verify in Seller Centre.
  lazada: {
    categoryCommission: {
      fashion:              7.00,   // Marketplace — tracker consensus mid-range
      electronics:          4.00,   // Marketplace — electronics low tier
      beauty:               7.00,   // Marketplace — beauty mid-high
      home_living:          6.00,   // Marketplace
      groceries:            5.00,   // Marketplace
      mom_baby:             6.50,   // Marketplace
      pet_supplies:         5.50,   // Marketplace
      hobbies_collectibles: 5.00,   // Marketplace
      automotive:           5.50,   // Marketplace
      others:               6.00,   // Marketplace
    },
    mallCategoryCommission: {
      fashion:              9.96,   // LazMall — sourced from tracker sites
      electronics:          6.00,   // LazMall
      beauty:               9.96,   // LazMall
      home_living:          8.50,   // LazMall
      groceries:            7.50,   // LazMall
      mom_baby:             9.00,   // LazMall
      pet_supplies:         8.00,   // LazMall
      hobbies_collectibles: 7.50,   // LazMall
      automotive:           8.00,   // LazMall
      others:               8.50,   // LazMall
    },
    platformShippingPercent: 4.0,
    paymentProcessingPercent: 2.24,
    spayLaterPercent: 1.5,          // LazPayLater surcharge
    fixedOrderFee: 5,               // ₱5.00 unconditional per order
    marketingProgram: {
      percent: 4.0,
      spikeDayPercent: 4.0,         // Lazada does not differentiate spike day rate
      maxCapPerItem: 100,
    },
    birTaxPercent: 0.5,
    lazadaMaxCommissionCap: 3500,   // Commission ceiling per item (~₱3,500)
    lazadaEdlpPercent: 2.0,         // EDLP participation deduction
    lazadaCoinsPercent: 2.0,        // Coins program deduction
    _lastVerified: 'July 2026',
    _source: 'Lazada Seller Centre PH (cross-referenced via tracker sites; login-walled)',
  },

  // ── TIKTOK SHOP PHILIPPINES ───────────────────────────────────────────────
  // Commission range (Marketplace): ~5%–8% by category (post-Jan 2025 restructure)
  // Commission range (Mall): higher tier
  // Transaction fee: 2.24%
  // Order processing fee: ₱3.00 (local sellers, effective Dec 2025)
  // Seller Growth Fee: 1.5% mandatory on all completed orders
  // BXP Certified Merchant rebate: 1.08% deducted from category commission
  // Source: TikTok Shop Seller Centre PH, Jan 2025 restructure
  tiktok: {
    categoryCommission: {
      fashion:              7.00,   // Post-Jan 2025 restructure — fashion higher tier
      electronics:          4.00,   // Electronics lower commission
      beauty:               6.00,   // Beauty mid tier
      home_living:          5.50,   // Home mid tier
      groceries:            5.00,   // Grocery standard
      mom_baby:             5.50,   // Mom & baby mid
      pet_supplies:         5.00,   // Pet standard
      hobbies_collectibles: 5.00,   // Hobby standard
      automotive:           5.00,   // Automotive standard
      others:               5.50,   // General
    },
    // TikTok Shop Mall rates — differentiated as of Jan 2025
    mallCategoryCommission: {
      fashion:              8.50,
      electronics:          5.00,
      beauty:               7.50,
      home_living:          6.50,
      groceries:            6.00,
      mom_baby:             6.50,
      pet_supplies:         6.00,
      hobbies_collectibles: 6.00,
      automotive:           6.00,
      others:               6.50,
    },
    platformShippingPercent: 5.5,
    paymentProcessingPercent: 2.24,
    fixedOrderFee: 3,               // ₱3.00 (local sellers, effective Dec 2025)
    marketingProgram: {
      percent: 3.36,
      spikeDayPercent: 3.36,        // TikTok does not differentiate spike day rate
      maxCapPerItem: 100,
    },
    birTaxPercent: 0.5,
    tiktokBxpRebatePercent: 1.08,  // 1.08% commission rebate for BXP Certified Merchants
    tiktokGrowthFeePercent: 1.5,   // Seller Growth Fee — mandatory on all orders
    _lastVerified: 'July 2026',
    _source: 'TikTok Shop Seller Centre PH (Jan 2025 restructure + Dec 2025 fee update)',
  },
}