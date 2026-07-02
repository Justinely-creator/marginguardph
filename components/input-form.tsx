'use client'

import { useState } from 'react'
import { type CategoryType, type PlatformType, categoryLabels } from '@/config/fees'

interface InputFormProps {
  // Product fields
  itemName: string
  onItemNameChange: (value: string) => void
  category: CategoryType
  onCategoryChange: (value: CategoryType) => void
  costPrice: string
  onCostPriceChange: (value: string) => void
  sellingPrice: string
  onSellingPriceChange: (value: string) => void
  sellerVoucher: string
  onSellerVoucherChange: (value: string) => void

  // Platform context
  platform: PlatformType

  // Global toggles
  isSpikeDaySale: boolean
  onSpikeDaySaleChange: (v: boolean) => void
  isBirTaxApplicable: boolean
  onBirTaxChange: (v: boolean) => void

  // Shopee-specific
  hasMdvCampaign: boolean
  onMdvChange: (v: boolean) => void
  hasLiveXtra: boolean
  onLiveXtraChange: (v: boolean) => void

  // Lazada-specific
  isLazadaSpa: boolean
  onLazadaSpaChange: (v: boolean) => void

  // TikTok-specific
  isBxpSeller: boolean
  onBxpChange: (v: boolean) => void
}

function Toggle({
  id,
  label,
  subLabel,
  checked,
  onChange,
  accentColor = 'text-primary',
}: {
  id: string
  label: string
  subLabel?: string
  checked: boolean
  onChange: (v: boolean) => void
  accentColor?: string
}) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
      />
      <div>
        <p className={`text-sm font-semibold ${checked ? accentColor : 'text-foreground'}`}>{label}</p>
        {subLabel && <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{subLabel}</p>}
      </div>
    </label>
  )
}

export function InputForm({
  itemName, onItemNameChange,
  category, onCategoryChange,
  costPrice, onCostPriceChange,
  sellingPrice, onSellingPriceChange,
  sellerVoucher, onSellerVoucherChange,
  platform,
  isSpikeDaySale, onSpikeDaySaleChange,
  isBirTaxApplicable, onBirTaxChange,
  hasMdvCampaign, onMdvChange,
  hasLiveXtra, onLiveXtraChange,
  isLazadaSpa, onLazadaSpaChange,
  isBxpSeller, onBxpChange,
}: InputFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  return (
    <div className="space-y-5 rounded-xl bg-card p-6 shadow-sm border border-border">

      {/* Item Name */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-foreground">
          Pangalan ng Produkto
        </label>
        <input
          type="text"
          placeholder="e.g., T-shirt, Phone Case"
          value={itemName}
          onChange={(e) => onItemNameChange(e.target.value)}
          className="w-full px-4 py-2.5 text-sm font-medium bg-card border-b-2 border-border focus:border-primary focus:outline-none transition-colors placeholder:text-muted-foreground"
        />
      </div>

      {/* Kategorya */}
      <div className="space-y-2">
        <label htmlFor="input-form-category" className="text-sm font-bold text-foreground">
          Kategorya
        </label>
        <select
          id="input-form-category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as CategoryType)}
          className="w-full px-4 py-2.5 text-sm font-medium bg-card border-b-2 border-border text-foreground focus:border-primary focus:outline-none transition-colors cursor-pointer"
        >
          {(Object.entries(categoryLabels) as [CategoryType, string][]).map(([slug, label]) => (
            <option key={slug} value={slug}>{label}</option>
          ))}
        </select>
      </div>

      {/* Cost Price */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-foreground">
          Presyong Gastos (PHP)
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-0 text-lg font-bold text-primary">₱</span>
          <input
            type="number"
            placeholder="0.00"
            value={costPrice}
            onChange={(e) => onCostPriceChange(e.target.value)}
            className="w-full pl-7 pr-4 py-2.5 text-sm font-medium bg-card border-b-2 border-border focus:border-primary focus:outline-none transition-colors placeholder:text-muted-foreground"
            min="0"
            step="0.01"
          />
        </div>
      </div>

      {/* Selling Price */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-foreground">
          Presyong Benta (PHP)
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-0 text-lg font-bold text-primary">₱</span>
          <input
            type="number"
            placeholder="0.00"
            value={sellingPrice}
            onChange={(e) => onSellingPriceChange(e.target.value)}
            className="w-full pl-7 pr-4 py-2.5 text-sm font-medium bg-card border-b-2 border-border focus:border-primary focus:outline-none transition-colors placeholder:text-muted-foreground"
            min="0"
            step="0.01"
          />
        </div>
      </div>

      {/* Seller-Funded Voucher */}
      <div className="space-y-2">
        <label className="text-sm font-bold text-foreground">
          Seller-Funded Voucher / Discount (₱)
          <span className="ml-2 text-xs font-normal text-muted-foreground">(opsyonal)</span>
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-0 text-lg font-bold text-amber-500">₱</span>
          <input
            type="number"
            placeholder="0.00"
            value={sellerVoucher}
            onChange={(e) => onSellerVoucherChange(e.target.value)}
            className="w-full pl-7 pr-4 py-2.5 text-sm font-medium bg-card border-b-2 border-border focus:border-primary focus:outline-none transition-colors placeholder:text-muted-foreground"
            min="0"
            step="0.01"
          />
        </div>
        <p className="text-xs text-muted-foreground">Direktang ibabawas sa iyong net payout</p>
      </div>

      {/* Collapsible Accordion for Advanced Options */}
      <div className="border-t border-border pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center justify-between w-full text-left font-bold text-xs text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors focus:outline-none"
        >
          <span>Advanced Campaign & Tax Settings (Optional)</span>
          <svg
            className={`w-4 h-4 transform transition-transform duration-200 ${
              showAdvanced ? 'rotate-180' : ''
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {showAdvanced && (
          <div className="mt-4 space-y-4">
            {/* Global Toggles */}
            <div className="space-y-2">
              <Toggle
                id="spike-day-toggle"
                label="Spike Day Sale (Double-Day / Payday)"
                subLabel="Applies the higher campaign rate for mega sale events"
                checked={isSpikeDaySale}
                onChange={onSpikeDaySaleChange}
                accentColor="text-yellow-500"
              />
              <Toggle
                id="bir-tax-toggle"
                label="Gross Annual Sales Exceed ₱500,000"
                subLabel="Enables 0.5% BIR withholding tax on remittance after fees"
                checked={isBirTaxApplicable}
                onChange={onBirTaxChange}
                accentColor="text-red-500"
              />
            </div>

            {/* Platform-Specific Toggles */}
            {platform === 'shopee' && (
              <div className="space-y-2 pt-2 border-t border-border/50">
                <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide mb-2">
                  Shopee Campaigns
                </p>
                <Toggle
                  id="mdv-toggle"
                  label="Mega Discount Voucher (MDV)"
                  subLabel="Adds MDV program fee to commission deductions"
                  checked={hasMdvCampaign}
                  onChange={onMdvChange}
                  accentColor="text-orange-500"
                />
                <Toggle
                  id="live-xtra-toggle"
                  label="Live Xtra / Coins Cashback"
                  subLabel="Stacks with MDV at discounted secondary rate"
                  checked={hasLiveXtra}
                  onChange={onLiveXtraChange}
                  accentColor="text-orange-500"
                />
              </div>
            )}

            {platform === 'lazada' && (
              <div className="space-y-2 pt-2 border-t border-border/50">
                <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-2">
                  Lazada Program
                </p>
                <Toggle
                  id="lazada-spa-toggle"
                  label="Lazada SPA (Promo+) Participant"
                  subLabel="Overrides standard commission with a flat 4.0% SPA service fee"
                  checked={isLazadaSpa}
                  onChange={onLazadaSpaChange}
                  accentColor="text-indigo-400"
                />
              </div>
            )}

            {platform === 'tiktok' && (
              <div className="space-y-2 pt-2 border-t border-border/50">
                <p className="text-xs font-semibold text-pink-400 uppercase tracking-wide mb-2">
                  TikTok Shop Tier
                </p>
                <Toggle
                  id="bxp-toggle"
                  label="BXP Certified Merchant"
                  subLabel="Applies 1.08% commission rebate to your category rate"
                  checked={isBxpSeller}
                  onChange={onBxpChange}
                  accentColor="text-pink-400"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
