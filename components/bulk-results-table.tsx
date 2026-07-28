'use client'

import { type PlatformType, type CategoryType, type PlatformFeeConfig, categoryLabels, platformFees } from '@/config/fees'
import { type CalculationOptions, calculateProfit } from '@/lib/calculations'
import { formatPhpCurrency } from '@/lib/currency'
import { Trash2, Download } from 'lucide-react'

export interface BulkItem {
  itemName: string
  costPrice: number
  sellingPrice: number
  category: CategoryType
  quantity: number
}

interface BulkResultsTableProps {
  items: BulkItem[]
  platform: PlatformType
  onClear: () => void
  options: CalculationOptions
  onItemCategoryChange: (index: number, category: CategoryType) => void
  onItemUpdate: (index: number, field: 'costPrice' | 'sellingPrice' | 'quantity', value: number) => void
  customFees?: Record<PlatformType, PlatformFeeConfig>
}

export function BulkResultsTable({
  items,
  platform,
  onClear,
  options,
  onItemCategoryChange,
  onItemUpdate,
  customFees,
}: BulkResultsTableProps) {
  if (items.length === 0) return null

  // The core calculation engine now handles quantity and order boundaries natively.
  const results = items.map(item => {
    const qty = item.quantity || 1
    const orderResult = calculateProfit(
      platform, 
      item.costPrice, 
      item.sellingPrice, 
      { ...options, quantity: qty }, 
      item.category, 
      customFees
    )
    
    // Isolate fixed fee from the row-level totals in bulk mode.
    const fixedFee = orderResult.fees.fixedOrderFee || 0
    const cleanTotalFees = orderResult.totalFees - fixedFee
    const cleanNetProfit = orderResult.netProfit + fixedFee
    const cleanMargin = orderResult.sellingPrice > 0 ? (cleanNetProfit / orderResult.sellingPrice) * 100 : 0

    return {
      ...item,
      result: {
        ...orderResult,
        totalFees: cleanTotalFees,
        netProfit: cleanNetProfit,
        profitMarginPercent: cleanMargin,
      }
    }
  })

  // Calculate batch summaries with fixed fee applied exactly once
  const config = customFees?.[platform] ?? platformFees[platform]
  let flatFeeToApply = 0
  if (platform === 'shopee') {
    flatFeeToApply = options.exceeds50Orders ? (config.fixedOrderFee || 0) : 0
  } else {
    flatFeeToApply = config.fixedOrderFee || 0
  }

  const totalRevenue = results.reduce((acc, row) => acc + (row.sellingPrice * row.quantity), 0)
  const totalFees = results.reduce((acc, row) => acc + row.result.totalFees, 0) + flatFeeToApply
  const totalNetProfit = results.reduce((acc, row) => acc + row.result.netProfit, 0) - flatFeeToApply

  const getMarginColor = (margin: number, isPanicking: boolean) => {
    if (isPanicking || margin < 0) return 'text-red-600 bg-red-50 border-red-200 animate-pulse'
    if (margin >= 20) return 'text-emerald-600 bg-emerald-50 border-emerald-200'
    return 'text-amber-600 bg-amber-50 border-amber-200'
  }

  // Formatting premium Multi-Tab Native Excel (.xlsx) file
  const handleExportExcel = async () => {
    const ExcelJS = await import('exceljs')
    const wb = new ExcelJS.Workbook()
    wb.creator = 'MarginGuard PH'
    wb.created = new Date()

    // ── Tab 1: Dashboard Summary ───────────────────────────────────────────
    const summarySheet = wb.addWorksheet('Dashboard Summary')
    summarySheet.views = [{ showGridLines: true }]

    // Title / Brand Banner
    summarySheet.getCell('A1').value = 'MarginGuard PH'
    summarySheet.getCell('A1').font = { bold: true, size: 16, color: { argb: 'FF0F172A' } }
    summarySheet.getCell('A2').value = `Projected Performance Report — Platform: ${platform.toUpperCase()}`
    summarySheet.getCell('A2').font = { italic: true, size: 10, color: { argb: 'FF64748B' } }

    // Summary Card Rows
    summarySheet.getCell('A4').value = 'Total Projected Revenue'
    summarySheet.getCell('B4').value = totalRevenue
    summarySheet.getCell('B4').numFmt = '₱#,##0.00'
    summarySheet.getCell('B4').font = { bold: true }

    summarySheet.getCell('A5').value = 'Total Platform Fees'
    summarySheet.getCell('B5').value = totalFees
    summarySheet.getCell('B5').numFmt = '₱#,##0.00'
    summarySheet.getCell('B5').font = { bold: true, color: { argb: 'FFEF4444' } } // Red text for deductions

    summarySheet.getCell('A6').value = 'Total Clean Net Profit'
    summarySheet.getCell('B6').value = totalNetProfit
    summarySheet.getCell('B6').numFmt = '₱#,##0.00'
    summarySheet.getCell('B6').font = {
      bold: true,
      color: totalNetProfit >= 0 ? { argb: 'FF22C55E' } : { argb: 'FFEF4444' } // Green for profit, Red for loss
    }

    summarySheet.columns = [
      { key: 'metric', width: 28 },
      { key: 'value', width: 22 }
    ]

    // ── Tab 2: SKU Pricing Matrix ──────────────────────────────────────────
    const matrixSheet = wb.addWorksheet('SKU Pricing Matrix')
    matrixSheet.views = [{ showGridLines: true }]

    matrixSheet.columns = [
      { header: 'Produkto', key: 'name', width: 25 },
      { header: 'Kategorya', key: 'category', width: 22 },
      { header: 'Dami', key: 'quantity', width: 12 },
      { header: 'Comm %', key: 'comm_pct', width: 12 },
      { header: 'Gastos', key: 'cost', width: 15 },
      { header: 'Benta', key: 'sell', width: 15 },
      { header: 'Fees (Total)', key: 'fees', width: 15 },
      { header: 'Net Profit', key: 'profit', width: 15 },
      { header: 'Margin', key: 'margin', width: 12 },
    ]

    // Style Matrix Header Row
    const matrixHeader = matrixSheet.getRow(1)
    matrixHeader.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1E293B' }, // Dark slate
      }
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
    })
    matrixHeader.height = 24

    results.forEach((row) => {
      const matrixRow = matrixSheet.addRow({
        name: row.itemName,
        category: categoryLabels[row.category] ?? row.category,
        quantity: row.quantity,
        comm_pct: row.result.commissionPercent / 100, // as decimal percentage
        cost: row.costPrice,
        sell: row.sellingPrice,
        fees: row.result.totalFees,
        profit: row.result.netProfit,
        margin: row.result.profitMarginPercent / 100,
      })

      // Financial and Percentage formatting masks
      matrixRow.getCell('comm_pct').numFmt = '0.0%'
      matrixRow.getCell('cost').numFmt = '₱#,##0.00'
      matrixRow.getCell('sell').numFmt = '₱#,##0.00'
      matrixRow.getCell('fees').numFmt = '₱#,##0.00'
      matrixRow.getCell('profit').numFmt = '₱#,##0.00'
      matrixRow.getCell('margin').numFmt = '0.0%'

      // Alignment rules
      matrixRow.getCell('quantity').alignment = { horizontal: 'right', vertical: 'middle' }
      matrixRow.getCell('comm_pct').alignment = { horizontal: 'right', vertical: 'middle' }
      matrixRow.getCell('cost').alignment = { horizontal: 'right', vertical: 'middle' }
      matrixRow.getCell('sell').alignment = { horizontal: 'right', vertical: 'middle' }
      matrixRow.getCell('fees').alignment = { horizontal: 'right', vertical: 'middle' }
      matrixRow.getCell('profit').alignment = { horizontal: 'right', vertical: 'middle' }
      matrixRow.getCell('margin').alignment = { horizontal: 'right', vertical: 'middle' }
    })

    // Dynamic column width adjustments (prevent text/monetary clipping)
    matrixSheet.columns.forEach((column) => {
      let maxLen = 0
      if (column.header) maxLen = column.header.length
      column.eachCell && column.eachCell({ includeEmpty: false }, (cell) => {
        const valStr = cell.value ? String(cell.value) : ''
        if (valStr.length > maxLen) maxLen = valStr.length
      })
      column.width = Math.max(maxLen + 4, 12)
    })

    // Generate blob & download
    const buffer = await wb.xlsx.writeBuffer()
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', 'MarginGuard_PH_Export.xlsx')
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }



  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <h3 className="text-lg font-semibold text-foreground">
          Resulta ng {items.length} Produkto
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-2 text-sm text-primary hover:bg-primary/10 px-3 py-1.5 rounded-md transition-colors font-medium border border-primary/20"
          >
            <Download className="w-4 h-4" />
            <span>I-export (Excel)</span>
          </button>
          <button
            onClick={onClear}
            className="flex items-center gap-2 text-sm text-destructive hover:bg-destructive/10 px-3 py-1.5 rounded-md transition-colors font-medium"
          >
            <Trash2 className="w-4 h-4" />
            <span>I-clear</span>
          </button>
        </div>
      </div>

      {/* Batch Aggregates */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
        <div className="bg-card border border-border p-3 rounded-2xl shadow-sm">
          <p className="text-[10px] sm:text-xs font-bold text-zinc-400 mb-0.5 uppercase tracking-wider">Total Revenue</p>
          <p className="text-base sm:text-lg font-black text-foreground">{formatPhpCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-card border border-border p-3 rounded-2xl shadow-sm">
          <p className="text-[10px] sm:text-xs font-bold text-zinc-400 mb-0.5 uppercase tracking-wider">Total Fees</p>
          <p className="text-base sm:text-lg font-black text-destructive">-{formatPhpCurrency(totalFees)}</p>
        </div>
        <div className="bg-card border border-border p-3 rounded-2xl shadow-sm">
          <p className="text-[10px] sm:text-xs font-bold text-zinc-400 mb-0.5 uppercase tracking-wider">Total Net Profit</p>
          <p className={`text-base sm:text-lg font-black ${totalNetProfit >= 0 ? 'text-emerald-500' : 'text-red-500 animate-pulse'}`}>
            {totalNetProfit >= 0 ? '+' : ''}{formatPhpCurrency(totalNetProfit)}
          </p>
        </div>
      </div>

      {/* Table grid */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs md:text-sm">
            <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
              <tr>
                <th className="px-2 md:px-4 py-3 font-semibold">Produkto</th>
                <th className="px-2 md:px-4 py-3 font-semibold min-w-[160px] md:min-w-[180px]">Kategorya</th>
                <th className="px-2 md:px-4 py-3 font-semibold text-right w-16 md:w-20">Dami</th>
                <th className="hidden md:table-cell px-2 md:px-4 py-3 font-semibold text-right">Comm %</th>
                <th className="px-2 md:px-4 py-3 font-semibold text-right min-w-[95px] w-24 md:w-32">Gastos</th>
                <th className="px-2 md:px-4 py-3 font-semibold text-right min-w-[95px] w-24 md:w-32">Benta</th>
                <th className="px-2 md:px-4 py-3 font-semibold text-right min-w-[110px]">Fees (Total)</th>
                <th className="px-2 md:px-4 py-3 font-semibold text-right min-w-[120px]">Net Profit</th>
                <th className="px-2 md:px-4 py-3 font-semibold text-center">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {results.map((row, idx) => (
                <tr key={idx} className="hover:bg-muted/30 transition-colors">
                  <td className="px-2 md:px-4 py-3 font-medium text-foreground whitespace-nowrap text-xs md:text-sm">
                    {row.itemName}
                  </td>
                  <td className="px-2 md:px-4 py-3">
                    <select
                      value={row.category}
                      onChange={(e) => onItemCategoryChange(idx, e.target.value as CategoryType)}
                      className="text-xs md:text-sm font-medium bg-muted/60 border border-border text-foreground rounded-md px-1.5 md:px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary/50 cursor-pointer w-full"
                    >
                      {(Object.entries(categoryLabels) as [CategoryType, string][]).map(([slug, label]) => (
                        <option key={slug} value={slug}>{label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 md:px-4 py-3 text-right">
                    <input
                      type="number"
                      value={row.quantity}
                      min="1"
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10)
                        onItemUpdate(idx, 'quantity', isNaN(val) || val <= 0 ? 1 : val)
                      }}
                      className="w-full bg-transparent text-right font-medium text-foreground border-b border-transparent focus:border-primary focus:bg-muted/50 rounded px-1 py-0.5 focus:outline-none text-xs md:text-sm transition-colors"
                    />
                  </td>
                  <td className="hidden md:table-cell px-2 md:px-4 py-3 text-right text-muted-foreground font-mono text-xs whitespace-nowrap">
                    {row.result.commissionPercent.toFixed(2)}%
                  </td>
                  <td className="px-2 md:px-4 py-3 text-right min-w-[95px] w-24 md:w-32">
                    <div className="relative flex items-center justify-end">
                      <span className="text-xs text-muted-foreground mr-1">₱</span>
                      <input
                        type="number"
                        value={row.costPrice}
                        step="0.01"
                        min="0"
                        onChange={(e) => {
                          const val = parseFloat(e.target.value)
                          onItemUpdate(idx, 'costPrice', isNaN(val) ? 0 : val)
                        }}
                        className="w-full bg-transparent text-right font-medium text-foreground border-b border-transparent focus:border-primary focus:bg-muted/50 rounded px-1 py-0.5 focus:outline-none text-xs md:text-sm transition-colors"
                      />
                    </div>
                    <p className="mt-1 text-[10px] md:text-xs text-muted-foreground whitespace-nowrap">
                      {formatPhpCurrency(row.costPrice)}
                    </p>
                  </td>
                  <td className="px-2 md:px-4 py-3 text-right min-w-[95px] w-24 md:w-32">
                    <div className="relative flex items-center justify-end">
                      <span className="text-xs text-muted-foreground mr-1">₱</span>
                      <input
                        type="number"
                        value={row.sellingPrice}
                        step="0.01"
                        min="0"
                        onChange={(e) => {
                          const val = parseFloat(e.target.value)
                          onItemUpdate(idx, 'sellingPrice', isNaN(val) ? 0 : val)
                        }}
                        className="w-full bg-transparent text-right font-medium text-foreground border-b border-transparent focus:border-primary focus:bg-muted/50 rounded px-1 py-0.5 focus:outline-none text-xs md:text-sm transition-colors"
                      />
                    </div>
                    <p className="mt-1 text-[10px] md:text-xs text-muted-foreground whitespace-nowrap">
                      {formatPhpCurrency(row.sellingPrice)}
                    </p>
                  </td>
                  <td className="px-2 md:px-4 py-3 text-right text-destructive whitespace-nowrap text-xs md:text-sm">
                    -{formatPhpCurrency(row.result.totalFees)}
                  </td>
                  <td className={`px-2 md:px-4 py-3 text-right font-bold whitespace-nowrap text-xs md:text-sm ${row.result.isPanicking ? 'text-red-500 animate-pulse' : 'text-foreground'}`}>
                    {formatPhpCurrency(row.result.netProfit)}
                  </td>
                  <td className="px-2 md:px-4 py-3 whitespace-nowrap">
                    <div className="flex justify-center">
                      <span className={`px-2 py-1 rounded-md text-xs font-bold border ${getMarginColor(row.result.profitMarginPercent, row.result.isPanicking)}`}>
                        {row.result.profitMarginPercent.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
