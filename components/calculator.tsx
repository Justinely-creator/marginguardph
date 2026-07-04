'use client'

import { useState } from 'react'
import { InputForm } from './input-form'
import { ResultsCard } from './results-card'
import { PlatformSummaryGrid } from './platform-summary-grid'
import { calculateProfit, type PlatformType, type CategoryType, type CalculationOptions, type SellerTierType } from '@/lib/calculations'
import { categoryLabels } from '@/config/fees'
import { ModeSelector } from './mode-selector'
import { CsvDropzone } from './csv-dropzone'
import { BulkResultsTable } from './bulk-results-table'
import { parseXLSX, type ParsedCsvItem } from '@/lib/utils'
import { usePlatformFees } from '@/hooks/usePlatformFees'
import { SettingsModal } from './settings-modal'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { formatPhpCurrency } from '@/lib/currency'
import { useSubscription } from '@/context/SubscriptionContext'
import { supabase } from '@/lib/supabase'
import { AuthModal } from './auth-modal'
import { PremiumModal } from './premium-modal'

const getPlatformBreakdownGlow = (platform: PlatformType) => {
  switch (platform) {
    case 'shopee': return 'shadow-[0_0_20px_rgba(249,115,22,0.3)] border-2 border-orange-300'
    case 'lazada': return 'shadow-[0_0_20px_rgba(99,102,241,0.3)] border-2 border-blue-300'
    case 'tiktok':  return 'shadow-[0_0_20px_rgba(236,72,153,0.3)] border-2 border-pink-300'
    default:         return 'shadow-lg border border-border'
  }
}

export default function Calculator() {
  const { user, isPremium, loading } = useSubscription()
  // ─── Platform & Mode ───────────────────────────────────────────────────────
  const [platform, setPlatform] = useState<PlatformType>('shopee')
  const [mode, setMode] = useState<'single' | 'bulk'>('single')

  // ─── Bulk State ────────────────────────────────────────────────────────────
  const [bulkItems, setBulkItems] = useState<ParsedCsvItem[]>([])

  // ─── Single-item inputs ────────────────────────────────────────────────────
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState<CategoryType>('fashion')
  const [costPrice, setCostPrice] = useState('')
  const [sellingPrice, setSellingPrice] = useState('')
  const [sellerVoucher, setSellerVoucher] = useState('')
  const [externalCost, setExternalCost] = useState('')
  const [sellerTier, setSellerTier] = useState<SellerTierType>('marketplace')
  const [usesPayLater, setUsesPayLater] = useState(false)

  // ─── Global toggles ────────────────────────────────────────────────────────
  const [isSpikeDaySale, setIsSpikeDaySale] = useState(false)
  const [isBirTaxApplicable, setIsBirTaxApplicable] = useState(false)

  // ─── Shopee-specific toggles ───────────────────────────────────────────────
  const [hasFss, setHasFss] = useState(false)
  const [hasCcb, setHasCcb] = useState(false)
  const [exceeds50Orders, setExceeds50Orders] = useState(false)

  // ─── Lazada-specific toggles ───────────────────────────────────────────────
  const [isLazadaSpa, setIsLazadaSpa] = useState(false)
  const [hasEdlp, setHasEdlp] = useState(false)
  const [hasCoinsProgram, setHasCoinsProgram] = useState(false)

  // ─── TikTok-specific toggles ───────────────────────────────────────────────
  const [isBxpSeller, setIsBxpSeller] = useState(false)

  // ─── Custom fee engine ─────────────────────────────────────────────────────
  const { fees: customFees, isCustomized, saveToStorage, resetToDefaults } = usePlatformFees()

  // ─── Platform change handler — flushes all stale platform toggles ──────────
  const handlePlatformChange = (newPlatform: PlatformType) => {
    setPlatform(newPlatform)
    setHasFss(false)
    setHasCcb(false)
    setIsLazadaSpa(false)
    setHasEdlp(false)
    setHasCoinsProgram(false)
    setIsBxpSeller(false)
    if (newPlatform !== 'shopee' && sellerTier === 'preferred') {
      setSellerTier('marketplace')
    }
  }

  // ─── Unified options object (inherited by bulk table too) ──────────────────
  const calculationOptions: CalculationOptions = {
    quantity: 1, // Will be overridden in bulk
    sellerTier,
    usesPayLater,
    isSpikeDaySale,
    isBirTaxApplicable,
    sellerVoucher: parseFloat(sellerVoucher) || 0,
    externalCost: parseFloat(externalCost) || 0,
    exceeds50Orders,
    hasFss,
    hasCcb,
    isLazadaSpa,
    hasEdlp,
    hasCoinsProgram,
    isBxpSeller,
  }

  // ─── Numeric values ────────────────────────────────────────────────────────
  let costNum = 0, sellingNum = 0
  if (mode === 'single') {
    costNum = parseFloat(costPrice) || 0
    sellingNum = parseFloat(sellingPrice) || 0
  } else {
    // For bulk mode overview calculation (optional), although we render aggregates down below
    costNum = bulkItems.reduce((acc, item) => acc + item.costPrice, 0)
    sellingNum = bulkItems.reduce((acc, item) => acc + item.sellingPrice, 0)
  }

  // ─── Calculation ───────────────────────────────────────────────────────────
  const result =
    costNum > 0 && sellingNum > 0
      ? calculateProfit(platform, costNum, sellingNum, calculationOptions, category, customFees)
      : null

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const handleFileUpload = async (file: File) => {
    if (!isPremium) return
    try {
      const items = await parseXLSX(file)
      setBulkItems(items)
    } catch (error) {
      console.error('Failed to parse XLSX', error)
    }
  }

  const handleItemCategoryChange = (index: number, newCategory: CategoryType) => {
    setBulkItems(prev => prev.map((item, i) =>
      i === index ? { ...item, category: newCategory } : item
    ))
  }

  const [showAuthModal, setShowAuthModal] = useState(false)

  const handleModeChange = (newMode: 'single' | 'bulk') => {
    if (newMode === 'bulk' && !user) {
      setShowAuthModal(true)
      return
    }
    setMode(newMode)
  }

  const handleItemUpdate = (index: number, field: 'costPrice' | 'sellingPrice' | 'quantity', value: number) => {
    setBulkItems(prev => prev.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    ))
  }

  const currentDate = new Date().toLocaleDateString('en-PH', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <div className="px-4 py-6 sm:py-8 sm:px-6 md:px-8">
        <div className="mx-auto w-full max-w-7xl relative">
          {/* Settings button — top-right */}
          <div className="flex justify-end mb-4 sm:mb-0 sm:absolute sm:right-0 sm:top-0 z-10 flex-wrap items-center gap-2">
            {user ? (
              <button
                onClick={() => supabase.auth.signOut()}
                className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 rounded-md"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 rounded-md"
              >
                Login / Sign Up
              </button>
            )}
            <SettingsModal
              fees={customFees}
              isCustomized={isCustomized}
              onSave={saveToStorage}
              onReset={resetToDefaults}
            />
          </div>

          <div className="space-y-3 text-center">
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground">MarginGuard PH</h1>
              <span className="inline-block px-3 py-1 rounded-full bg-muted/40 border border-muted-foreground/20 text-xs font-semibold text-muted-foreground">
                Updated {currentDate}
              </span>
            </div>
            <p className="text-base text-foreground font-medium">
              Alamin ang tunay mong kita bago mag-lista.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-4 pb-12 sm:px-6 md:px-8">
        <div className="mx-auto w-full max-w-7xl relative">
          <ModeSelector mode={mode} onModeChange={handleModeChange} />

          {/* Platform Summary Grid */}
          <PlatformSummaryGrid
            costPrice={costNum}
            sellingPrice={sellingNum}
            selectedPlatform={platform}
            onPlatformSelect={handlePlatformChange}
            options={calculationOptions}
          />

          {mode === 'single' ? (
            <>
              {/* Two Column Layout */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Left — Input Form with all toggles */}
                <div>
                  <InputForm
                    itemName={itemName}
                    onItemNameChange={setItemName}
                    category={category}
                    onCategoryChange={setCategory}
                    costPrice={costPrice}
                    onCostPriceChange={setCostPrice}
                    sellingPrice={sellingPrice}
                    onSellingPriceChange={setSellingPrice}
                    sellerVoucher={sellerVoucher}
                    onSellerVoucherChange={setSellerVoucher}
                    externalCost={externalCost}
                    onExternalCostChange={setExternalCost}
                    platform={platform}
                    sellerTier={sellerTier}
                    onSellerTierChange={setSellerTier}
                    usesPayLater={usesPayLater}
                    onUsesPayLaterChange={setUsesPayLater}
                    isSpikeDaySale={isSpikeDaySale}
                    onSpikeDaySaleChange={setIsSpikeDaySale}
                    isBirTaxApplicable={isBirTaxApplicable}
                    onBirTaxChange={setIsBirTaxApplicable}
                    hasFss={hasFss}
                    onFssChange={setHasFss}
                    hasCcb={hasCcb}
                    onCcbChange={setHasCcb}
                    exceeds50Orders={exceeds50Orders}
                    onExceeds50OrdersChange={setExceeds50Orders}
                    isLazadaSpa={isLazadaSpa}
                    onLazadaSpaChange={setIsLazadaSpa}
                    hasEdlp={hasEdlp}
                    onEdlpChange={setHasEdlp}
                    hasCoinsProgram={hasCoinsProgram}
                    onCoinsProgramChange={setHasCoinsProgram}
                    isBxpSeller={isBxpSeller}
                    onBxpChange={setIsBxpSeller}
                  />
                </div>

                {/* Right — Results Card */}
                <div>
                  {result ? (
                    <ResultsCard result={result} itemName={itemName} platform={platform} category={category} />
                  ) : (
                    <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center shadow-sm h-full flex items-center justify-center">
                      <p className="text-sm text-muted-foreground font-medium">
                        Magpasok ng presyo para makita ang tubo
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Detailed Breakdown Below */}
              {result && (
                <div className="mt-8">
                  {/* Panic alert banner */}
                  {result.isPanicking && (
                    <div className="flex items-center gap-3 p-4 mb-4 rounded-xl bg-red-950/60 border border-red-500/50 text-red-400">
                      <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                      <p className="text-sm font-semibold">
                        Babala: Ang iyong produkto ay naglulugi! Baguhin ang presyo o bawasan ang mga gastos.
                      </p>
                    </div>
                  )}

                  <div className={`rounded-xl bg-card p-6 ${getPlatformBreakdownGlow(platform)}`}>
                    <h2 className="text-lg font-semibold text-foreground mb-5">
                      Detalyadong Breakdown para sa {platform.charAt(0).toUpperCase() + platform.slice(1)}
                    </h2>
                    <div className="space-y-3.5">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-foreground">Presyong Benta</span>
                        <span className="text-sm font-bold text-emerald-500">+{formatPhpCurrency(result.sellingPrice)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-foreground">Presyong Gastos</span>
                        <span className="text-sm font-bold text-foreground">-{formatPhpCurrency(result.costPrice)}</span>
                      </div>

                      <div className="border-t border-border pt-3.5">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-sm font-semibold text-foreground">Kabuuang Platform Fees</span>
                          <span className="text-sm font-bold text-foreground">-{formatPhpCurrency(result.totalFees)}</span>
                        </div>
                        <div className="space-y-2 pl-4 border-l-2 border-border">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-foreground">
                              {platform === 'lazada' && isLazadaSpa
                                ? `Commission (SPA Promo+ Service Fee — ${result.commissionPercent.toFixed(2)}%)`
                                : `Commission (${categoryLabels[category]} — ${result.commissionPercent.toFixed(2)}%)`
                              }
                            </span>
                            <span className="text-sm font-semibold text-foreground">{formatPhpCurrency(result.fees.commission)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-foreground">Platform Shipping Fee</span>
                            <span className="text-sm font-semibold text-foreground">{formatPhpCurrency(result.fees.shipping)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-foreground">Payment Processing</span>
                            <span className="text-sm font-semibold text-foreground">{formatPhpCurrency(result.fees.paymentProcessing)}</span>
                          </div>
                          {result.fees.bnplSurcharge > 0 && (
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-blue-400">
                                {platform === 'tiktok' ? 'TikTok PayLater Surcharge' : 'BNPL Surcharge (SPayLater / LazPayLater)'}
                              </span>
                              <span className="text-sm font-semibold text-blue-400">{formatPhpCurrency(result.fees.bnplSurcharge)}</span>
                            </div>
                          )}
                           {result.fees.fixedOrderFee > 0 && (
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-foreground">
                                {platform === 'shopee' ? 'Fixed Per-Order Fee' : 'Order Processing Fee'}
                              </span>
                              <span className="text-sm font-semibold text-foreground">{formatPhpCurrency(result.fees.fixedOrderFee)}</span>
                            </div>
                          )}
                          {result.fees.marketing > 0 && (
                            <div className="flex justify-between items-center text-amber-500">
                              <span className="text-sm">
                                Campaign Fee{isSpikeDaySale ? ' (Spike Day)' : ''}
                                {hasFss && hasCcb && platform === 'shopee' ? ' (FSS + CCB Stacked)' : ''}
                              </span>
                              <span className="text-sm font-semibold">{formatPhpCurrency(result.fees.marketing)}</span>
                            </div>
                          )}
                          {result.fees.edlpDeduction > 0 && (
                            <div className="flex justify-between items-center text-amber-500">
                              <span className="text-sm">EDLP Fee (Lazada)</span>
                              <span className="text-sm font-semibold">{formatPhpCurrency(result.fees.edlpDeduction)}</span>
                            </div>
                          )}
                          {result.fees.coinsDeduction > 0 && (
                            <div className="flex justify-between items-center text-amber-500">
                              <span className="text-sm">Coins Program Fee (Lazada)</span>
                              <span className="text-sm font-semibold">{formatPhpCurrency(result.fees.coinsDeduction)}</span>
                            </div>
                          )}
                          {platform === 'tiktok' && result.fees.tiktokSellerGrowthFee !== undefined && result.fees.tiktokSellerGrowthFee > 0 && (
                            <div className="flex justify-between items-center text-foreground">
                              <span className="text-sm">Seller Growth Fee (TikTok)</span>
                              <span className="text-sm font-semibold">{formatPhpCurrency(result.fees.tiktokSellerGrowthFee)}</span>
                            </div>
                          )}
                          {result.fees.birTax > 0 && (
                            <div className="flex justify-between items-center text-red-400">
                              <span className="text-sm">BIR Withholding Tax (on gross baseline)</span>
                              <span className="text-sm font-semibold">{formatPhpCurrency(result.fees.birTax)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {result.fees.voucherDeduction > 0 && (
                        <div className="flex justify-between items-center text-amber-400 border-t border-border pt-3.5">
                          <span className="text-sm font-medium">Seller-Funded Voucher / Discount</span>
                          <span className="text-sm font-semibold">-{formatPhpCurrency(result.fees.voucherDeduction)}</span>
                        </div>
                      )}

                      {result.fees.externalCost > 0 && (
                        <div className="flex justify-between items-center text-red-400 border-t border-border pt-3.5">
                          <span className="text-sm font-medium">External Cost / Ads Spend</span>
                          <span className="text-sm font-semibold">-{formatPhpCurrency(result.fees.externalCost)}</span>
                        </div>
                      )}

                      <div className={`border-t border-border pt-4 flex justify-between items-center ${result.isPanicking ? 'bg-red-950/30 -mx-2 px-2 rounded-lg' : ''}`}>
                        <span className="text-base font-bold text-foreground">True Net Profit</span>
                        <span className={`text-3xl font-black ${result.isPanicking ? 'text-red-500' : 'text-primary'}`}>
                          {formatPhpCurrency(result.netProfit)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6">
              {bulkItems.length === 0 ? (
                <CsvDropzone onFileSelected={handleFileUpload} />
              ) : (
                <>
                  {/* Shared Campaign Modifiers (Global Options) for Bulk Mode */}
                  <div className="rounded-xl bg-card p-6 border border-border shadow-sm">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
                      Shared Campaign Modifiers (Global Options)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                        <input
                          type="checkbox"
                          checked={isSpikeDaySale}
                          onChange={(e) => setIsSpikeDaySale(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                        />
                        <div>
                          <p className={`text-sm font-semibold ${isSpikeDaySale ? 'text-yellow-500' : 'text-foreground'}`}>
                            Spike Day Sale (Double-Day / Payday)
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                            Applies the higher campaign rate for mega sale events
                          </p>
                        </div>
                      </label>

                      <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                        <input
                          type="checkbox"
                          checked={isBirTaxApplicable}
                          onChange={(e) => setIsBirTaxApplicable(e.target.checked)}
                          className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                        />
                        <div>
                          <p className={`text-sm font-semibold ${isBirTaxApplicable ? 'text-red-500' : 'text-foreground'}`}>
                            Gross Annual Sales Exceed ₱500,000
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                            Enables 0.5% BIR withholding tax on gross selling price baseline.
                          </p>
                        </div>
                      </label>

                      {platform === 'shopee' && (
                        <>
                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={hasFss}
                              onChange={(e) => setHasFss(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${hasFss ? 'text-orange-500' : 'text-foreground'}`}>
                                Free Shipping Special (FSS)
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Adds FSS program fee to commission deductions
                              </p>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={hasCcb}
                              onChange={(e) => setHasCcb(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${hasCcb ? 'text-orange-500' : 'text-foreground'}`}>
                                Coins Cashback (CCB)
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Stacks with FSS at discounted rate
                              </p>
                            </div>
                          </label>
                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={exceeds50Orders}
                              onChange={(e) => setExceeds50Orders(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${exceeds50Orders ? 'text-orange-500' : 'text-foreground'}`}>
                                ✨ Achieved 50+ Orders This Month
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Applies the ₱5.00 fixed per-order fee across all loaded products.
                              </p>
                            </div>
                          </label>
                        </>
                      )}

                      {platform === 'lazada' && (
                        <>
                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={isLazadaSpa}
                              onChange={(e) => setIsLazadaSpa(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${isLazadaSpa ? 'text-indigo-400' : 'text-foreground'}`}>
                                Lazada SPA (Promo+) Participant
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Overrides standard commission with a flat 4.0% SPA service fee
                              </p>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={hasEdlp}
                              onChange={(e) => setHasEdlp(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${hasEdlp ? 'text-indigo-400' : 'text-foreground'}`}>
                                Everyday Low Price (EDLP)
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Applies Lazada multi-channel campaign participation fee (2.0%).
                              </p>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={hasCoinsProgram}
                              onChange={(e) => setHasCoinsProgram(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${hasCoinsProgram ? 'text-indigo-400' : 'text-foreground'}`}>
                                Lazada Coins Program
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Applies standard platform item-level coin discount deductions (2.0%).
                              </p>
                            </div>
                          </label>
                        </>
                      )}

                      {platform === 'tiktok' && (
                        <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors col-span-1 sm:col-span-2">
                          <input
                            type="checkbox"
                            checked={isBxpSeller}
                            onChange={(e) => setIsBxpSeller(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                          />
                          <div>
                            <p className={`text-sm font-semibold ${isBxpSeller ? 'text-pink-400' : 'text-foreground'}`}>
                              BXP Certified Merchant
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                              Applies 1.08% commission rebate to your category rate
                            </p>
                          </div>
                        </label>
                      )}
                    </div>
                  </div>

                  <BulkResultsTable
                    items={bulkItems}
                    platform={platform}
                    onClear={() => setBulkItems([])}
                    options={calculationOptions}
                    onItemCategoryChange={handleItemCategoryChange}
                    onItemUpdate={handleItemUpdate}
                    customFees={customFees}
                  />
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-6 sm:px-6 md:px-8 border-t border-border">
        <div className="mx-auto w-full max-w-7xl text-center">
          <p className="text-xs text-muted-foreground font-medium">
            Para sa mga Filipino online sellers • Accurate platform fees
          </p>
        </div>
      </div>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {(mode === 'bulk' && user && !isPremium && !loading) && <PremiumModal onClose={() => setMode('single')} />}
    </div>
  )
}
