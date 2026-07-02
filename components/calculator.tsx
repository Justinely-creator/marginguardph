'use client'

import { useEffect, useState } from 'react'
import { InputForm } from './input-form'
import { ResultsCard } from './results-card'
import { PlatformSummaryGrid } from './platform-summary-grid'
import { calculateProfit, type PlatformType, type CategoryType, type CalculationOptions } from '@/lib/calculations'
import { categoryLabels } from '@/config/fees'
import { ModeSelector } from './mode-selector'
import { CsvDropzone } from './csv-dropzone'
import { BulkResultsTable } from './bulk-results-table'
import { parseXLSX, type ParsedCsvItem } from '@/lib/utils'
import { usePlatformFees } from '@/hooks/usePlatformFees'
import { SettingsModal } from './settings-modal'
import { AlertTriangle } from 'lucide-react'
import { formatPhpCurrency } from '@/lib/currency'
import { useSubscription } from '@/context/SubscriptionContext'
import { AuthModal } from './auth-modal'
import { PremiumPaywallModal } from './premium-paywall-modal'

const getPlatformBreakdownGlow = (platform: PlatformType) => {
  switch (platform) {
    case 'shopee': return 'shadow-[0_0_20px_rgba(249,115,22,0.3)] border-2 border-orange-300'
    case 'lazada': return 'shadow-[0_0_20px_rgba(99,102,241,0.3)] border-2 border-blue-300'
    case 'tiktok':  return 'shadow-[0_0_20px_rgba(236,72,153,0.3)] border-2 border-pink-300'
    default:         return 'shadow-lg border border-border'
  }
}

export default function Calculator() {
  const { user, isPremium, loading: subscriptionLoading, submitGcashPayment } = useSubscription()

  // ─── Platform & Mode ───────────────────────────────────────────────────────
  const [platform, setPlatform] = useState<PlatformType>('shopee')
  const [mode, setMode] = useState<'single' | 'bulk'>('single')
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [premiumModalOpen, setPremiumModalOpen] = useState(false)

  // ─── Bulk State ────────────────────────────────────────────────────────────
  const [bulkItems, setBulkItems] = useState<ParsedCsvItem[]>([])

  // ─── Single-item inputs ────────────────────────────────────────────────────
  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState<CategoryType>('fashion')
  const [costPrice, setCostPrice] = useState('')
  const [sellingPrice, setSellingPrice] = useState('')
  const [sellerVoucher, setSellerVoucher] = useState('')

  // ─── Global toggles ────────────────────────────────────────────────────────
  const [isSpikeDaySale, setIsSpikeDaySale] = useState(false)
  const [isBirTaxApplicable, setIsBirTaxApplicable] = useState(false)

  // ─── Shopee-specific toggles ───────────────────────────────────────────────
  const [hasMdvCampaign, setHasMdvCampaign] = useState(false)
  const [hasLiveXtra, setHasLiveXtra] = useState(false)

  // ─── Lazada-specific toggles ───────────────────────────────────────────────
  const [isLazadaSpa, setIsLazadaSpa] = useState(false)

  // ─── TikTok-specific toggles ───────────────────────────────────────────────
  const [isBxpSeller, setIsBxpSeller] = useState(false)

  // ─── Custom fee engine ─────────────────────────────────────────────────────
  const { fees: customFees, isCustomized, saveToStorage, resetToDefaults } = usePlatformFees()

  // ─── Platform change handler — flushes all stale platform toggles ──────────
  const handlePlatformChange = (newPlatform: PlatformType) => {
    setPlatform(newPlatform)
    setHasMdvCampaign(false)
    setHasLiveXtra(false)
    setIsLazadaSpa(false)
    setIsBxpSeller(false)
  }

  // ─── Unified options object (inherited by bulk table too) ──────────────────
  const calculationOptions: CalculationOptions = {
    isSpikeDaySale,
    isBirTaxApplicable,
    sellerVoucher: parseFloat(sellerVoucher) || 0,
    hasMdvCampaign,
    hasLiveXtra,
    isLazadaSpa,
    isBxpSeller,
  }

  // ─── Numeric values ────────────────────────────────────────────────────────
  let costNum = 0, sellingNum = 0
  if (mode === 'single') {
    costNum = parseFloat(costPrice) || 0
    sellingNum = parseFloat(sellingPrice) || 0
  } else {
    costNum = bulkItems.reduce((acc, item) => acc + item.costPrice, 0)
    sellingNum = bulkItems.reduce((acc, item) => acc + item.sellingPrice, 0)
  }

  // ─── Calculation ───────────────────────────────────────────────────────────
  const result =
    costNum > 0 && sellingNum > 0
      ? calculateProfit(platform, costNum, sellingNum, calculationOptions, category, customFees)
      : null

  // ─── Handlers ──────────────────────────────────────────────────────────────
  const openAccessGate = () => {
    if (!user) {
      setAuthModalOpen(true)
      return
    }

    if (!isPremium) {
      setPremiumModalOpen(true)
    }
  }

  const handleModeChange = (nextMode: 'single' | 'bulk') => {
    if (nextMode === 'single') {
      setMode('single')
      return
    }

    if (subscriptionLoading) {
      return
    }
    if (!user) {
      openAccessGate()
      return
    }

    if (!isPremium) {
      setMode('bulk')
      setPremiumModalOpen(true)
      return
    }

    setMode('bulk')
  }

  const handleFileUpload = async (file: File) => {
    if (!user || !isPremium) {
      openAccessGate()
      return
    }

    try {
      const items = await parseXLSX(file)
      setBulkItems(items)
    } catch (error) {
      console.error('Failed to parse XLSX', error)
    }
  }

  useEffect(() => {
    if (mode === 'bulk' && !subscriptionLoading && !user) {
      setMode('single')
    }
  }, [mode, subscriptionLoading, user])

  const handleItemCategoryChange = (index: number, newCategory: CategoryType) => {
    setBulkItems(prev => prev.map((item, i) =>
      i === index ? { ...item, category: newCategory } : item
    ))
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
          <div className="flex justify-end mb-4 sm:mb-0 sm:absolute sm:right-0 sm:top-0 z-10">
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
        <div className="mx-auto w-full max-w-7xl">
          <ModeSelector mode={mode} onModeChange={handleModeChange} />

          {/* Platform Summary Grid */}
          <PlatformSummaryGrid
            costPrice={costNum}
            sellingPrice={sellingNum}
            selectedPlatform={platform}
            onPlatformSelect={handlePlatformChange}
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
                    platform={platform}
                    isSpikeDaySale={isSpikeDaySale}
                    onSpikeDaySaleChange={setIsSpikeDaySale}
                    isBirTaxApplicable={isBirTaxApplicable}
                    onBirTaxChange={setIsBirTaxApplicable}
                    hasMdvCampaign={hasMdvCampaign}
                    onMdvChange={setHasMdvCampaign}
                    hasLiveXtra={hasLiveXtra}
                    onLiveXtraChange={setHasLiveXtra}
                    isLazadaSpa={isLazadaSpa}
                    onLazadaSpaChange={setIsLazadaSpa}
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
                              Commission ({categoryLabels[category]} — {result.commissionPercent.toFixed(2)}%)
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
                          {result.fees.fixedOrderFee > 0 && (
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-foreground">Fixed Per-Order Fee</span>
                              <span className="text-sm font-semibold text-foreground">{formatPhpCurrency(result.fees.fixedOrderFee)}</span>
                            </div>
                          )}
                          {result.fees.marketing > 0 && (
                            <div className="flex justify-between items-center text-amber-500">
                              <span className="text-sm">
                                Campaign Fee{isSpikeDaySale ? ' (Spike Day)' : ''}
                                {hasMdvCampaign && hasLiveXtra && platform === 'shopee' ? ' (MDV + Live Xtra)' : ''}
                              </span>
                              <span className="text-sm font-semibold">{formatPhpCurrency(result.fees.marketing)}</span>
                            </div>
                          )}
                          {result.fees.birTax > 0 && (
                            <div className="flex justify-between items-center text-red-400">
                              <span className="text-sm">BIR Withholding Tax (on remittance)</span>
                              <span className="text-sm font-semibold">{formatPhpCurrency(result.fees.birTax)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {result.fees.voucherDeduction > 0 && (
                        <div className="flex justify-between items-center text-amber-400">
                          <span className="text-sm font-medium">Seller-Funded Voucher / Discount</span>
                          <span className="text-sm font-semibold">-{formatPhpCurrency(result.fees.voucherDeduction)}</span>
                        </div>
                      )}

                      <div className={`border-t border-border pt-4 flex justify-between items-center ${result.isPanicking ? 'bg-red-950/30 -mx-2 px-2 rounded-lg' : ''}`}>
                        <span className="text-base font-bold text-foreground">Netong Tubo</span>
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
              {!user && (
                <div className="rounded-xl border border-primary/40 bg-primary/5 p-5 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    Kailangan munang mag-login o gumawa ng account para ma-access ang Maramihan (CSV Bulk).
                  </p>
                  <button
                    onClick={() => setAuthModalOpen(true)}
                    className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                  >
                    Mag-login / Gumawa ng Account
                  </button>
                </div>
              )}

              {user && !isPremium && (
                <div className="rounded-xl border border-primary/40 bg-primary/5 p-5 text-center">
                  <p className="text-sm font-semibold text-foreground">
                    Premium feature ang Maramihan (CSV Bulk). Isang Produkto ay mananatiling 100% libre.
                  </p>
                  <button
                    onClick={() => setPremiumModalOpen(true)}
                    className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                  >
                    I-unlock ang Premium
                  </button>
                </div>
              )}

              {!user || !isPremium ? null : bulkItems.length === 0 ? (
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
                            Enables 0.5% BIR withholding tax on remittance after fees
                          </p>
                        </div>
                      </label>

                      {platform === 'shopee' && (
                        <>
                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={hasMdvCampaign}
                              onChange={(e) => setHasMdvCampaign(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${hasMdvCampaign ? 'text-orange-500' : 'text-foreground'}`}>
                                Mega Discount Voucher (MDV)
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Adds MDV program fee to commission deductions
                              </p>
                            </div>
                          </label>

                          <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors">
                            <input
                              type="checkbox"
                              checked={hasLiveXtra}
                              onChange={(e) => setHasLiveXtra(e.target.checked)}
                              className="mt-0.5 w-4 h-4 rounded border-border text-primary focus:ring-primary bg-background flex-shrink-0"
                            />
                            <div>
                              <p className={`text-sm font-semibold ${hasLiveXtra ? 'text-orange-500' : 'text-foreground'}`}>
                                Live Xtra / Coins Cashback
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">
                                Stacks with MDV at discounted secondary rate
                              </p>
                            </div>
                          </label>
                        </>
                      )}

                      {platform === 'lazada' && (
                        <label className="flex items-start gap-3 cursor-pointer select-none p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border transition-colors col-span-1 sm:col-span-2">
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

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <PremiumPaywallModal
        open={premiumModalOpen}
        onClose={() => setPremiumModalOpen(false)}
        onSubmitPayment={submitGcashPayment}
      />
    </div>
  )
}
