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
  spikeDayPercent: number  // 2026 Spike Day (Double-Day / Payday) adjusted rate
  maxCapPerItem: number    // Per-unit cap in PHP
}

export interface PlatformFeeConfig {
  categoryCommission: Record<CategoryType, number>
  mallCategoryCommission?: Record<CategoryType, number> // Secondary matrix for 'mall' tier
  platformShippingPercent: number
  platformShippingCap?: number              // Optional shipping fee ceiling in PHP
  paymentProcessingPercent: number
  spayLaterPercent?: number                 // SPayLater/LazPayLater surcharge (e.g., 1.5%)
  fixedOrderFee: number                     // Flat per-completed-order fee in PHP
  marketingProgram: MarketingProgramConfig
  birTaxPercent: number                     // Effective 0.5% withholding
  stackedProgramDiscount?: number           // Shopee: 1% discount when FSS + CCB stacked
  lazadaMaxCommissionCap?: number           // Lazada: commission ceiling per item (~₱3,500)
  lazadaEdlpPercent?: number                // Lazada: EDLP participation deduction
  lazadaCoinsPercent?: number               // Lazada: Coins program deduction
  tiktokBxpRebatePercent?: number           // TikTok: rebate for BXP Certified Merchants
  tiktokGrowthFeePercent?: number           // TikTok: Seller Growth Fee
}

export const platformFees: Record<PlatformType, PlatformFeeConfig> = {
  shopee: {
    categoryCommission: {
      fashion:              10.00,
      electronics:          7.00,
      beauty:               9.50,
      home_living:          8.00,
      groceries:            5.00,
      mom_baby:             8.00,
      pet_supplies:         7.50,
      hobbies_collectibles: 6.50,
      automotive:           7.00,
      others:               7.50,
    },
    mallCategoryCommission: {
      fashion:              11.08,
      electronics:          6.00,
      beauty:               11.00,
      home_living:          8.00,
      groceries:            6.00,
      mom_baby:             9.00,
      pet_supplies:         8.50,
      hobbies_collectibles: 7.50,
      automotive:           8.00,
      others:               8.50,
    },
    platformShippingPercent: 5.6,
    platformShippingCap: 100,          // Shipping fee capped at ₱100 per order
    paymentProcessingPercent: 2.24,    // 2.24% VAT-inclusive handling fee
    spayLaterPercent: 1.5,             // SPayLater surcharge
    fixedOrderFee: 5,                  // ₱5 flat per-completed-order processing charge
    marketingProgram: {
      percent: 4.0,                    // Standard FSS / CCB entry rate (per program)
      spikeDayPercent: 5.0,            // 2026 Spike Day (Double-Day / Payday) adjustment
      maxCapPerItem: 200,              // Max marketing fee per single item
    },
    birTaxPercent: 0.5,
    stackedProgramDiscount: 1.0,       // 1% discount when stacking FSS + CCB
  },
  lazada: {
    categoryCommission: {
      fashion:              7.43,
      electronics:          5.00,
      beauty:               7.43,
      home_living:          6.00,
      groceries:            5.00,
      mom_baby:             7.00,
      pet_supplies:         6.00,
      hobbies_collectibles: 5.50,
      automotive:           6.00,
      others:               6.50,
    },
    mallCategoryCommission: {
      fashion:              9.96,
      electronics:          6.00,
      beauty:               9.96,
      home_living:          8.50,
      groceries:            7.50,
      mom_baby:             9.00,
      pet_supplies:         8.50,
      hobbies_collectibles: 8.00,
      automotive:           8.50,
      others:               9.00,
    },
    platformShippingPercent: 4.0,      // Flat 4.0% for Lazada across all tiers
    paymentProcessingPercent: 2.24,
    spayLaterPercent: 1.5,             // LazPayLater surcharge
    fixedOrderFee: 5,
    marketingProgram: {
      percent: 4.0,
      spikeDayPercent: 4.0,            // Lazada does not differentiate spike day rate
      maxCapPerItem: 100,
    },
    birTaxPercent: 0.5,
    lazadaMaxCommissionCap: 3500,      // Commission capped at ~₱3,500 ($60 equiv) per item
    lazadaEdlpPercent: 2.0,            // EDLP deduction
    lazadaCoinsPercent: 2.0,           // Coins program deduction
  },
  tiktok: {
    categoryCommission: {
      fashion:              5.00,
      electronics:          3.50,
      beauty:               5.00,
      home_living:          5.00,
      groceries:            5.00,
      mom_baby:             5.50,
      pet_supplies:         5.00,
      hobbies_collectibles: 4.50,
      automotive:           5.00,
      others:               5.00,
    },
    platformShippingPercent: 5.5,
    paymentProcessingPercent: 2.24,
    fixedOrderFee: 3,
    marketingProgram: {
      percent: 3.36,
      spikeDayPercent: 3.36,           // TikTok does not differentiate spike day rate
      maxCapPerItem: 100,
    },
    birTaxPercent: 0.5,
    tiktokBxpRebatePercent: 1.08,     // 1.08% commission rebate for BXP Certified Merchants
    tiktokGrowthFeePercent: 1.5,      // TikTok Seller Growth Fee
  },
}