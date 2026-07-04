'use client'

import { useState, useCallback } from 'react'
import {
  type PlatformType,
  type CategoryType,
  type PlatformFeeConfig,
  type MarketingProgramConfig,
  categoryLabels,
} from '@/config/fees'
import { type CustomFees } from '@/hooks/usePlatformFees'
import { Settings, X, RotateCcw, Save } from 'lucide-react'

// ─── Types ───────────────────────────────────────────────────────────────────

interface SettingsModalProps {
  fees: CustomFees
  isCustomized: boolean
  onSave: (draft: CustomFees) => void
  onReset: () => CustomFees
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const PLATFORMS: { key: PlatformType; label: string; color: string; accent: string }[] = [
  { key: 'shopee', label: 'Shopee',      color: 'text-orange-500', accent: 'border-orange-500' },
  { key: 'lazada', label: 'Lazada',      color: 'text-indigo-400', accent: 'border-indigo-400' },
  { key: 'tiktok', label: 'TikTok Shop', color: 'text-pink-400',   accent: 'border-pink-400'   },
]

const CATEGORIES = Object.entries(categoryLabels) as [CategoryType, string][]

// ─── Input Component ──────────────────────────────────────────────────────────

function FeeInput({
  label,
  value,
  unit,
  hint,
  className = '',
  onChange,
}: {
  label: string
  value: number
  unit: string
  hint?: string
  className?: string
  onChange: (v: number) => void
}) {
  return (
    <div className={`space-y-1 ${className}`}>
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        {label}
      </label>
      {hint && <p className="text-xs text-muted-foreground/70 leading-tight">{hint}</p>}
      <div className="relative flex items-center">
        <span className="absolute left-3 text-xs font-bold text-muted-foreground select-none">{unit}</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value)
            if (!isNaN(parsed)) onChange(Math.max(0, parsed))
          }}
          className="w-full pl-8 pr-3 py-2 text-sm font-medium bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
        />
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function SettingsModal({ fees, isCustomized, onSave, onReset }: SettingsModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activePlatform, setActivePlatform] = useState<PlatformType>('shopee')
  const [draft, setDraft] = useState<CustomFees>(() => JSON.parse(JSON.stringify(fees)))

  const openModal = useCallback(() => {
    setDraft(JSON.parse(JSON.stringify(fees)))
    setIsOpen(true)
  }, [fees])

  // Update top-level scalar field
  const handleScalarChange = (
    platform: PlatformType,
    field: keyof Omit<PlatformFeeConfig, 'categoryCommission' | 'marketingProgram'>,
    value: number
  ) => {
    setDraft(prev => ({
      ...prev,
      [platform]: { ...prev[platform], [field]: Math.max(0, value) },
    }))
  }

  // Update nested marketingProgram field
  const handleMarketingChange = (
    platform: PlatformType,
    field: keyof MarketingProgramConfig,
    value: number
  ) => {
    setDraft(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        marketingProgram: {
          ...prev[platform].marketingProgram,
          [field]: Math.max(0, value),
        },
      },
    }))
  }

  // Update category commission
  const handleCategoryChange = (platform: PlatformType, category: CategoryType, value: number) => {
    setDraft(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        categoryCommission: {
          ...prev[platform].categoryCommission,
          [category]: Math.max(0, value),
        },
      },
    }))
  }

  const handleSave = () => {
    onSave(draft)
    setIsOpen(false)
  }

  const handleReset = () => {
    const defaults = onReset()
    setDraft(JSON.parse(JSON.stringify(defaults)))
  }

  const pf = PLATFORMS.find(p => p.key === activePlatform)!
  const cf = draft[activePlatform]

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={openModal}
        className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all text-xs font-semibold ${
          isCustomized
            ? 'bg-primary/10 border-primary/30 text-primary'
            : 'bg-muted/40 border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/40'
        }`}
        title="Platform Fee Settings"
      >
        <Settings className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Fee Settings</span>
        {isCustomized && (
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
        )}
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
          <div
            className="pointer-events-auto w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-card border border-border shadow-2xl shadow-black/40"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
              <div>
                <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                  <Settings className="w-4 h-4 text-primary" />
                  Platform Fee Settings
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  I-customize ang mga bayarin ayon sa iyong platform account tier.
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform Tabs */}
            <div className="flex border-b border-border flex-shrink-0">
              {PLATFORMS.map(p => (
                <button
                  key={p.key}
                  onClick={() => setActivePlatform(p.key)}
                  className={`flex-1 px-4 py-3 text-sm font-semibold transition-all border-b-2 ${
                    activePlatform === p.key
                      ? `${p.color} ${p.accent} bg-muted/30`
                      : 'text-muted-foreground border-transparent hover:text-foreground hover:bg-muted/20'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

              {/* Category Commissions */}
              <section>
                <h3 className="text-xs font-bold text-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full bg-current ${pf.color}`} />
                  Category Commission Rates
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map(([slug, label]) => (
                    <FeeInput
                      key={slug}
                      label={label}
                      value={cf.categoryCommission[slug]}
                      unit="%"
                      onChange={(v) => handleCategoryChange(activePlatform, slug, v)}
                    />
                  ))}
                </div>
              </section>

              {/* Platform & Operational Fees */}
              <section>
                <h3 className="text-xs font-bold text-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full bg-current ${pf.color}`} />
                  Platform & Operational Fees
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <FeeInput
                    label="Platform Shipping"
                    value={cf.platformShippingPercent}
                    unit="%"
                    onChange={(v) => handleScalarChange(activePlatform, 'platformShippingPercent', v)}
                  />
                  <FeeInput
                    label="Payment Processing"
                    value={cf.paymentProcessingPercent}
                    unit="%"
                    onChange={(v) => handleScalarChange(activePlatform, 'paymentProcessingPercent', v)}
                  />
                  <FeeInput
                    label="Fixed Per-Order Fee"
                    value={cf.fixedOrderFee}
                    unit="₱"
                    hint="Flat fee deducted per completed order"
                    onChange={(v) => handleScalarChange(activePlatform, 'fixedOrderFee', v)}
                  />
                  <FeeInput
                    label="BIR Withholding Tax"
                    value={cf.birTaxPercent}
                    unit="%"
                    hint="Ang epektibong bawas ay 0.5% na kinukwenta direktang mula sa Gross Selling Price bago ibawas ang platform fees."
                    onChange={(v) => handleScalarChange(activePlatform, 'birTaxPercent', v)}
                  />
                </div>
              </section>

              {/* Marketing Program */}
              <section>
                <h3 className="text-xs font-bold text-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full bg-current ${pf.color}`} />
                  Marketing Program Rates
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <FeeInput
                    label="Standard Campaign %"
                    value={cf.marketingProgram.percent}
                    unit="%"
                    hint="Applied during normal sale periods"
                    onChange={(v) => handleMarketingChange(activePlatform, 'percent', v)}
                  />
                  <FeeInput
                    label="Spike Day Campaign %"
                    value={cf.marketingProgram.spikeDayPercent}
                    unit="%"
                    hint="Applied during Double-Day / Payday sales"
                    onChange={(v) => handleMarketingChange(activePlatform, 'spikeDayPercent', v)}
                  />
                  <FeeInput
                    className="col-span-2"
                    label="Max Cap Per Item"
                    value={cf.marketingProgram.maxCapPerItem}
                    unit="₱"
                    hint="Maximum marketing fee charged per single item"
                    onChange={(v) => handleMarketingChange(activePlatform, 'maxCapPerItem', v)}
                  />
                </div>
              </section>

              {/* Platform-specific optional caps */}
              {activePlatform === 'shopee' && cf.stackedProgramDiscount !== undefined && (
                <section>
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    FSS + CCB Stacking Discount
                  </h3>
                  <FeeInput
                    label="FSS + CCB Stack Discount"
                    value={cf.stackedProgramDiscount}
                    unit="%"
                    hint="Fee discount applied to the secondary program when FSS + CCB are both active"
                    onChange={(v) => handleScalarChange(activePlatform, 'stackedProgramDiscount', v)}
                  />
                </section>
              )}

              {activePlatform === 'lazada' && cf.lazadaMaxCommissionCap !== undefined && (
                <section>
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    Lazada Commission Cap
                  </h3>
                  <FeeInput
                    label="Max Commission Per Item"
                    value={cf.lazadaMaxCommissionCap}
                    unit="₱"
                    hint="Commission is capped at this PHP value per item (~₱3,500 / $60 equiv)"
                    onChange={(v) => handleScalarChange(activePlatform, 'lazadaMaxCommissionCap', v)}
                  />
                </section>
              )}

              {activePlatform === 'tiktok' && cf.tiktokBxpRebatePercent !== undefined && (
                <section>
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-widest mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-pink-400" />
                    TikTok BXP Rebate
                  </h3>
                  <FeeInput
                    label="BXP Certified Merchant Rebate"
                    value={cf.tiktokBxpRebatePercent}
                    unit="%"
                    hint="Commission rate reduction for BXP Certified Merchants"
                    onChange={(v) => handleScalarChange(activePlatform, 'tiktokBxpRebatePercent', v)}
                  />
                </section>
              )}

            </div>

            {/* Footer Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 px-6 py-4 border-t border-border flex-shrink-0 bg-muted/20">
              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-1.5 text-xs sm:text-sm text-muted-foreground hover:text-destructive transition-colors font-medium py-1.5 sm:py-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                I-reset sa Default
              </button>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs sm:text-sm font-medium text-muted-foreground hover:bg-muted/60 transition-colors border border-border sm:border-transparent"
                >
                  Kanselahin
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 rounded-lg bg-primary text-primary-foreground text-xs sm:text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm"
                >
                  <Save className="w-3.5 h-3.5" />
                  I-save ang Pagbabago
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
