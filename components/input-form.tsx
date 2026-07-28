'use client'

import { useState } from 'react'
import { type CategoryType, type PlatformType, categoryLabels } from '@/config/fees'
import { type SellerTierType } from '@/lib/calculations'
import { Info } from 'lucide-react'

interface InputFormProps {
  isBulkMode?: boolean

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
  externalCost: string
  onExternalCostChange: (value: string) => void

  // Platform context
  platform: PlatformType

  // Global & General toggles
  sellerTier: SellerTierType
  onSellerTierChange: (v: SellerTierType) => void
  usesPayLater: boolean
  onUsesPayLaterChange: (v: boolean) => void
  isSpikeDaySale: boolean
  onSpikeDaySaleChange: (v: boolean) => void
  isBirTaxApplicable: boolean
  onBirTaxChange: (v: boolean) => void

  // Shopee-specific
  hasFss: boolean
  onFssChange: (v: boolean) => void
  hasCcb: boolean
  onCcbChange: (v: boolean) => void
  exceeds50Orders: boolean
  onExceeds50OrdersChange: (v: boolean) => void

  // Lazada-specific
  isLazadaSpa: boolean
  onLazadaSpaChange: (v: boolean) => void
  hasEdlp: boolean
  onEdlpChange: (v: boolean) => void
  hasCoinsProgram: boolean
  onCoinsProgramChange: (v: boolean) => void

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
  const [showInfo, setShowInfo] = useState(false)

  return (
    <div className="flex items-start gap-3 p-2.5 sm:p-3 rounded-lg bg-muted/20 border border-border/60 transition-colors">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0 cursor-pointer"
      />
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <label htmlFor={id} className={`text-sm font-semibold select-none cursor-pointer flex-1 ${checked ? accentColor : 'text-foreground'}`}>
            {label}
          </label>
          {subLabel && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                setShowInfo(!showInfo)
              }}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              <Info className="w-4 h-4" />
            </button>
          )}
        </div>
        {subLabel && showInfo && (
          <p className="text-[11px] text-muted-foreground mt-1.5 leading-tight pr-6">{subLabel}</p>
        )}
      </div>
    </div>
  )
}

export function InputForm({
  itemName, onItemNameChange,
  category, onCategoryChange,
  costPrice, onCostPriceChange,
  sellingPrice, onSellingPriceChange,
  sellerVoucher, onSellerVoucherChange,
  externalCost, onExternalCostChange,
  platform,
  sellerTier, onSellerTierChange,
  usesPayLater, onUsesPayLaterChange,
  isSpikeDaySale, onSpikeDaySaleChange,
  isBirTaxApplicable, onBirTaxChange,
  hasFss, onFssChange,
  hasCcb, onCcbChange,
  exceeds50Orders, onExceeds50OrdersChange,
  isLazadaSpa, onLazadaSpaChange,
  hasEdlp, onEdlpChange,
  hasCoinsProgram, onCoinsProgramChange,
  isBxpSeller, onBxpChange,
  isBulkMode = false,
}: InputFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const voucherLabel = platform === 'tiktok' 
    ? 'Seller Vouchers / Live Subsidy (₱)'
    : 'Store Vouchers / Discounts (₱)'

  return (
    <div className="space-y-3 rounded-2xl bg-card p-5 shadow-sm border border-border">

      {!isBulkMode && (
        <div className="space-y-1">
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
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
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Kategorya */}
        {!isBulkMode && (
          <div className="space-y-1 relative w-full">
            <label htmlFor="input-form-category" className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Kategorya
            </label>
            <div className="relative w-full">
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
          </div>
        )}

        {/* Seller Tier */}
        <div className={`space-y-1 relative ${isBulkMode ? 'w-full sm:col-span-2' : 'w-full'}`}>
          <label htmlFor="input-form-seller-tier" className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Seller Tier
          </label>
          <div className="relative w-full">
            <select
              id="input-form-seller-tier"
              value={sellerTier}
              onChange={(e) => onSellerTierChange(e.target.value as SellerTierType)}
              className="w-full px-4 py-2.5 text-sm font-medium bg-card border-b-2 border-border text-foreground focus:border-primary focus:outline-none transition-colors cursor-pointer"
            >
              <option value="marketplace">Marketplace</option>
              {platform === 'shopee' && <option value="preferred">Preferred / Preferred+</option>}
              {platform === 'shopee' && <option value="mall">Shopee Mall</option>}
              {platform === 'lazada' && <option value="mall">LazMall</option>}
              {platform === 'tiktok' && <option value="mall">TikTok Shop Mall</option>}
            </select>
          </div>
        </div>
      </div>

      {!isBulkMode && (
        <>
          <div className="grid grid-cols-2 gap-3 w-full">
            {/* Cost Price */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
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
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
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
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            {/* Seller-Funded Voucher */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider leading-tight">
                {voucherLabel}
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
            </div>

            {/* External Costs */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider leading-tight">
                External Cost / Ads Spend (₱)
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-0 text-lg font-bold text-red-500">₱</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={externalCost}
                  onChange={(e) => onExternalCostChange(e.target.value)}
                  className="w-full pl-7 pr-4 py-2.5 text-sm font-medium bg-card border-b-2 border-border focus:border-primary focus:outline-none transition-colors placeholder:text-muted-foreground"
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Ang vouchers at external costs ay direktang ibinabawas sa iyong net profit calculation.</p>
        </>
      )}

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
                id="bnpl-toggle"
                label={
                  platform === 'shopee'
                    ? "SPayLater Transaction"
                    : platform === 'lazada'
                    ? "LazPayLater Transaction"
                    : platform === 'tiktok'
                    ? "TikTok PayLater Transaction"
                    : "Buy-Now-Pay-Later Transaction"
                }
                subLabel={
                  platform === 'shopee'
                    ? "Customer uses SPayLater (adds +1.5% fee)"
                    : platform === 'lazada'
                    ? "Customer uses LazPayLater (adds +1.5% fee)"
                    : platform === 'tiktok'
                    ? "Customer uses TikTok PayLater."
                    : "Customer uses SPayLater / LazPayLater (adds +1.5% fee)"
                }
                checked={usesPayLater}
                onChange={onUsesPayLaterChange}
                accentColor="text-blue-500"
              />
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
                subLabel="Enables 0.5% BIR withholding tax on gross selling price baseline."
                checked={isBirTaxApplicable}
                onChange={onBirTaxChange}
                accentColor="text-red-500"
              />
            </div>

            {/* Platform-Specific Toggles */}
            {platform === 'shopee' && (
              <div className="space-y-2 pt-2 border-t border-border/50">
                <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide mb-2">
                  Shopee Campaigns & Settings
                </p>
                <Toggle
                  id="fss-toggle"
                  label="Free Shipping Special (FSS)"
                  subLabel="Adds FSS program fee to commission deductions"
                  checked={hasFss}
                  onChange={onFssChange}
                  accentColor="text-orange-500"
                />
                <Toggle
                  id="ccb-toggle"
                  label="Coins Cashback (CCB)"
                  subLabel="Adds CCB program fee. Stacks with FSS at discounted rate."
                  checked={hasCcb}
                  onChange={onCcbChange}
                  accentColor="text-orange-500"
                />
                <Toggle
                  id="volume-exemption-toggle"
                  label="✨ Achieved 50+ Orders This Month"
                  subLabel="Applies the ₱5.00 fixed order fee (first 50 orders are free)"
                  checked={exceeds50Orders}
                  onChange={onExceeds50OrdersChange}
                  accentColor="text-foreground"
                />
              </div>
            )}

            {platform === 'lazada' && (
              <div className="space-y-2 pt-2 border-t border-border/50">
                <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-2">
                  Lazada Programs
                </p>
                <Toggle
                  id="edlp-toggle"
                  label="Everyday Low Price (EDLP)"
                  subLabel="Applies Lazada multi-channel campaign participation fee."
                  checked={hasEdlp}
                  onChange={onEdlpChange}
                  accentColor="text-indigo-400"
                />
                <Toggle
                  id="coins-toggle"
                  label="Lazada Coins Program"
                  subLabel="Applies standard platform item-level coin discount deductions."
                  checked={hasCoinsProgram}
                  onChange={onCoinsProgramChange}
                  accentColor="text-indigo-400"
                />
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
