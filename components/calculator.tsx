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
  const [showPremiumModal, setShowPremiumModal] = useState(false)

  // Listen for custom trigger events from other components
  useState(() => {
    if (typeof window !== 'undefined') {
      const handleTrigger = () => setShowPremiumModal(true)
      window.addEventListener('trigger-premium-modal', handleTrigger)
      return () => window.removeEventListener('trigger-premium-modal', handleTrigger)
    }
  })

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

  const currentDate = 'JUL 5, 2026'

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      {/* Header */}
      <div className="px-4 py-4 sm:py-6">
        <div className="mx-auto w-full max-w-lg">
          <div className="flex items-start justify-between mb-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5 text-2xl font-bold font-heading tracking-tight text-foreground">
                <span className="w-7.5 h-7.5 rounded-lg bg-gradient-to-br from-primary to-[#B87A22] flex items-center justify-center font-bold text-sm text-[#1A1002] flex-shrink-0">
                  ₱
                </span>
                MarginGuard PH
              </div>
              <span className="font-mono text-[10.5px] text-muted-foreground/80 bg-secondary border border-border px-2.5 py-0.5 rounded-full w-fit tracking-wide">
                UPDATED {currentDate}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {user ? (
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="font-sans text-xs font-medium text-muted-foreground hover:text-foreground bg-transparent border border-border px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="font-sans text-xs font-medium text-muted-foreground hover:text-foreground bg-transparent border border-border px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Login
                </button>
              )}
              <SettingsModal
                fees={customFees}
                isCustomized={isCustomized}
                onSave={saveToStorage}
                onReset={resetToDefaults}
              />
            </div>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            Alamin ang <span className="text-primary font-semibold">tunay</span> mong kita bago mag-lista.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-4 pb-12">
        <div className="mx-auto w-full max-w-lg">
          <ModeSelector mode={mode} onModeChange={handleModeChange} />

          {/* Platform Summary Grid */}
          <PlatformSummaryGrid
            mode={mode}
            costPrice={costNum}
            sellingPrice={sellingNum}
            category={category}
            bulkItems={bulkItems}
            selectedPlatform={platform}
            onPlatformSelect={handlePlatformChange}
            options={calculationOptions}
            customFees={customFees}
          />

          {(mode === 'single' || isPremium) ? (
            <>
              {mode === 'single' ? (
                <>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {/* Left — Input Form with all toggles */}
                <div className="order-2 lg:order-1">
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
                <div className="order-1 lg:order-2">
                  {result ? (
                    <ResultsCard result={result} itemName={itemName} platform={platform} category={category} isPremium={isPremium} />
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center shadow-sm h-full flex items-center justify-center">
                      <p className="text-sm text-muted-foreground font-medium">
                        Magpasok ng presyo para makita ang tubo
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Detailed Breakdown Below */}
              {result && (
                <div className="mt-4">
                  {/* Panic alert banner */}
                  {result.isPanicking && (
                    <div className="flex items-center gap-3 p-4 mb-4 rounded-2xl bg-red-950/60 border border-red-500/50 text-red-400">
                      <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                      <p className="text-sm font-semibold">
                        Babala: Ang iyong produkto ay naglulugi! Baguhin ang presyo o bawasan ang mga gastos.
                      </p>
                    </div>
                  )}

                  {/* Receipt styled detailed breakdown */}
                  <div className={`receipt-notched rounded-md bg-card p-6 border border-border shadow-md`}>
                    <h2 className="font-mono text-xs font-semibold text-muted-foreground uppercase tracking-widest text-center mb-6">
                      Detalyadong Breakdown para sa <strong className="text-foreground">{platform === 'shopee' ? 'Shopee' : platform === 'lazada' ? 'Lazada' : 'TikTok Shop'}</strong>
                    </h2>
                    <div className="space-y-0.5 font-mono">
                      <div className="flex justify-between items-center text-sm py-1">
                        <span className="text-muted-foreground">Presyong Benta</span>
                        <span className="font-bold text-emerald-400">+{formatPhpCurrency(result.sellingPrice)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm py-1">
                        <span className="text-muted-foreground">Presyong Gastos</span>
                        <span className="font-bold text-red-400">-{formatPhpCurrency(result.costPrice)}</span>
                      </div>

                      <hr className="border-t border-dashed border-border/85 my-3" />

                      <div className="flex justify-between items-center text-sm py-1">
                        <span className="text-muted-foreground">Kabuuang Platform Fee</span>
                        <span className="font-bold text-red-400">-{formatPhpCurrency(result.totalFees)}</span>
                      </div>
                      
                      <div className="bg-secondary/40 rounded-xl p-3 my-2 space-y-2 text-xs border border-border/40">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground/90">
                            {platform === 'lazada' && isLazadaSpa
                              ? `Commission (SPA Promo+ Service Fee — ${result.commissionPercent.toFixed(2)}%)`
                              : `Commission (${categoryLabels[category]} — ${result.commissionPercent.toFixed(2)}%)`
                            }
                          </span>
                          <span className="font-semibold text-muted-foreground">{formatPhpCurrency(result.fees.commission)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground/90">Platform Shipping Fee</span>
                          <span className="font-semibold text-muted-foreground">{formatPhpCurrency(result.fees.shipping)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground/90">Payment Processing</span>
                          <span className="font-semibold text-muted-foreground">{formatPhpCurrency(result.fees.paymentProcessing)}</span>
                        </div>
                        {result.fees.bnplSurcharge > 0 && (
                          <div className="flex justify-between items-center text-blue-400/90">
                            <span>
                              {platform === 'tiktok' ? 'TikTok PayLater Surcharge' : 'BNPL Surcharge'}
                            </span>
                            <span className="font-semibold">{formatPhpCurrency(result.fees.bnplSurcharge)}</span>
                          </div>
                        )}
                        {result.fees.fixedOrderFee > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground/90">
                              {platform === 'shopee' ? 'Fixed Per-Order Fee' : 'Order Processing Fee'}
                            </span>
                            <span className="font-semibold text-muted-foreground">{formatPhpCurrency(result.fees.fixedOrderFee)}</span>
                          </div>
                        )}
                        {result.fees.marketing > 0 && (
                          <div className="flex justify-between items-center text-primary/95">
                            <span>
                              Campaign Fee{isSpikeDaySale ? ' (Spike Day)' : ''}
                            </span>
                            <span className="font-semibold">{formatPhpCurrency(result.fees.marketing)}</span>
                          </div>
                        )}
                        {result.fees.edlpDeduction > 0 && (
                          <div className="flex justify-between items-center text-primary/95">
                            <span>EDLP Fee (Lazada)</span>
                            <span className="font-semibold">{formatPhpCurrency(result.fees.edlpDeduction)}</span>
                          </div>
                        )}
                        {result.fees.coinsDeduction > 0 && (
                          <div className="flex justify-between items-center text-primary/95">
                            <span>Coins Program Fee (Lazada)</span>
                            <span className="font-semibold">{formatPhpCurrency(result.fees.coinsDeduction)}</span>
                          </div>
                        )}
                        {platform === 'tiktok' && result.fees.tiktokSellerGrowthFee !== undefined && result.fees.tiktokSellerGrowthFee > 0 && (
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground/90">Seller Growth Fee (TikTok)</span>
                            <span className="font-semibold text-muted-foreground">{formatPhpCurrency(result.fees.tiktokSellerGrowthFee)}</span>
                          </div>
                        )}
                        {result.fees.birTax > 0 && (
                          <div className="flex justify-between items-center text-red-400/90">
                            <span>BIR Withholding Tax</span>
                            <span className="font-semibold">{formatPhpCurrency(result.fees.birTax)}</span>
                          </div>
                        )}
                      </div>

                      {result.fees.voucherDeduction > 0 && (
                        <>
                          <hr className="border-t border-dashed border-border/85 my-3" />
                          <div className="flex justify-between items-center text-sm py-1 text-primary">
                            <span>Seller-Funded Voucher / Discount</span>
                            <span className="font-bold">-{formatPhpCurrency(result.fees.voucherDeduction)}</span>
                          </div>
                        </>
                      )}

                      {result.fees.externalCost > 0 && (
                        <>
                          <hr className="border-t border-dashed border-border/85 my-3" />
                          <div className="flex justify-between items-center text-sm py-1 text-red-400">
                            <span>External Cost / Ads Spend</span>
                            <span className="font-bold">-{formatPhpCurrency(result.fees.externalCost)}</span>
                          </div>
                        </>
                      )}

                      <hr className="border-t border-dashed border-border/85 my-3" />

                      <div className="flex justify-between items-baseline pt-4">
                        <span className="text-base font-bold text-foreground font-sans">True Net Profit</span>
                        <span className={`text-3xl font-black ${result.isPanicking ? 'text-red-500' : 'text-primary'}`}>
                          {formatPhpCurrency(result.netProfit)}
                        </span>
                      </div>
                      <div className="text-center text-[9px] text-muted-foreground/45 tracking-wider mt-4 font-mono">
                        ★ MARGINGUARD PH · SI KUYA MARGIN ★
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-6">
              <InputForm
                isBulkMode={true}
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
              <CsvDropzone
                onFileSelected={async (file) => {
                  const data = await parseXLSX(file)
                  setBulkItems(data)
                }}
              />
                <BulkResultsTable
                  items={bulkItems}
                  onItemUpdate={handleItemUpdate}
                  onItemCategoryChange={handleItemCategoryChange}
                  onClear={() => setBulkItems([])}
                  platform={platform}
                  options={calculationOptions}
                  customFees={customFees}
                />
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {/* ── BULK FEATURE PREVIEW + PAYWALL ─────────────────────────── */}
          <div className="bg-card border border-primary/30 rounded-2xl overflow-hidden shadow-lg relative">
            {/* Gold accent bar */}
            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-[#F0C169] to-primary" />

            {/* Header pitch */}
            <div className="px-5 pt-6 pb-4 text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/15 border border-primary/30 mb-3">
                <span className="font-mono text-[9px] font-bold tracking-widest text-primary">PRO</span>
              </div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-1">Maramihang Produkto</h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                I-upload ang iyong catalog. Tingnan ang margin ng bawat produkto. I-export sa Excel.
              </p>
            </div>

            {/* ── DEMO TABLE PREVIEW (blurred) ── */}
            <div className="relative mx-4 mb-4 rounded-xl overflow-hidden border border-border/60">
              {/* Demo rows — purely visual */}
              <table className="w-full text-xs">
                <thead className="bg-muted/60">
                  <tr className="text-muted-foreground text-[10px] uppercase tracking-wider">
                    <th className="px-3 py-2 text-left font-semibold">Produkto</th>
                    <th className="px-3 py-2 text-right font-semibold">Gastos</th>
                    <th className="px-3 py-2 text-right font-semibold">Benta</th>
                    <th className="px-3 py-2 text-right font-semibold">Fees</th>
                    <th className="px-3 py-2 text-right font-semibold">Net Profit</th>
                    <th className="px-3 py-2 text-center font-semibold">Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {[
                    { name: 'Classic Tee - White', cost: '₱85', sell: '₱199', fees: '₱43.20', profit: '₱70.80', margin: '35.6%', color: 'text-emerald-400' },
                    { name: 'Denim Shorts - S/M/L', cost: '₱210', sell: '₱450', fees: '₱97.65', profit: '₱142.35', margin: '31.6%', color: 'text-emerald-400' },
                    { name: 'Floral Blouse - XS-XL', cost: '₱320', sell: '₱599', fees: '₱129.98', profit: '₱149.02', margin: '24.9%', color: 'text-emerald-400' },
                    { name: 'Phone Case - iPhone 15', cost: '₱45', sell: '₱149', fees: '₱32.33', profit: '₱71.67', margin: '48.1%', color: 'text-emerald-400' },
                    { name: 'Skincare Set - Bundle', cost: '₱480', sell: '₱799', fees: '₱173.38', profit: '-₱54.38', margin: '-6.8%', color: 'text-red-400' },
                  ].map((row, i) => (
                    <tr key={i} className={`${i >= 2 ? 'blur-[3px] select-none' : ''} transition-all`}>
                      <td className="px-3 py-2 font-medium text-foreground whitespace-nowrap">{row.name}</td>
                      <td className="px-3 py-2 text-right font-mono text-muted-foreground">{row.cost}</td>
                      <td className="px-3 py-2 text-right font-mono text-muted-foreground">{row.sell}</td>
                      <td className="px-3 py-2 text-right font-mono text-destructive">{row.fees}</td>
                      <td className={`px-3 py-2 text-right font-mono font-bold ${row.color}`}>{row.profit}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          row.margin.startsWith('-')
                            ? 'text-red-500 bg-red-500/10 border-red-500/20'
                            : 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
                        }`}>{row.margin}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Blur overlay on bottom rows */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-card to-transparent pointer-events-none" />
            </div>

            {/* Excel export preview chip */}
            <div className="flex items-center justify-center gap-2 mx-4 mb-4 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-[11px] text-emerald-400 font-semibold">I-export lahat sa Excel — Dashboard Summary + SKU Matrix tabs</span>
            </div>

            {/* CTA */}
            <div className="px-4 pb-5">
              <div className="flex items-baseline justify-center gap-1.5 mb-3">
                <span className="font-heading text-3xl font-black text-primary">₱149</span>
                <span className="text-xs text-muted-foreground">• one-time fee only</span>
              </div>
              <button
                onClick={() => setShowPremiumModal(true)}
                className="w-full bg-gradient-to-r from-primary to-[#F0C169] text-[#1A1002] font-bold py-3.5 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all font-sans shadow-lg shadow-primary/20 cursor-pointer text-sm"
              >
                I-unlock ang Pro
              </button>
              <p className="text-center text-[10px] text-muted-foreground/60 mt-2">Walang monthly fees. Forever access.</p>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-6 sm:px-6 md:px-8 border-t border-border">
        <div className="mx-auto w-full max-w-7xl text-center">
          <p className="text-[10px] text-muted-foreground/60 mb-2 leading-relaxed max-w-md mx-auto">
            ⚠️ Mga numero ay approximations batay sa publicly available na fee structures (napatunayan: Hulyo 2026). Palaging i-verify ang aktwal na rates sa iyong Seller Centre bago mag-presyo. Hindi responsable ang MarginGuard PH sa mga desisyon sa pagpepresyo na ginawa base sa mga estimates na ito.
          </p>
          <p className="text-xs text-muted-foreground font-medium">
            Para sa mga Filipino online sellers • Rates last verified: July 2026
          </p>
        </div>
      </div>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showPremiumModal && <PremiumModal onClose={() => setShowPremiumModal(false)} />}
    </div>
  )
}
