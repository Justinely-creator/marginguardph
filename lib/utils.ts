import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

import * as XLSX from 'xlsx'
import { type CategoryType, categoryLabels } from '@/config/fees'

export interface ParsedCsvItem {
  itemName: string
  costPrice: number
  sellingPrice: number
  category: CategoryType
  quantity: number
}

const VALID_CATEGORIES: CategoryType[] = [
  'fashion', 'electronics', 'beauty', 'home_living', 'groceries', 'mom_baby',
  'pet_supplies', 'hobbies_collectibles', 'automotive', 'others',
]

// Accepts slug keys ("electronics") or friendly labels ("Electronics & Gadgets")
export function normalizeCategory(raw: string): CategoryType {
  if (!raw) return 'fashion'
  const trimmed = raw.trim()

  // Direct slug match
  const asSlug = trimmed.toLowerCase().replace(/\s+/g, '_') as CategoryType
  if (VALID_CATEGORIES.includes(asSlug)) return asSlug

  // Friendly label match (case-insensitive)
  const labelEntry = (Object.entries(categoryLabels) as [CategoryType, string][]).find(
    ([, label]) => label.toLowerCase() === trimmed.toLowerCase()
  )
  if (labelEntry) return labelEntry[0]

  return 'fashion'
}

export function parseXLSX(file: File): Promise<ParsedCsvItem[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })

        // Use the first sheet that isn't our hidden categories sheet
        const sheetName = workbook.SheetNames.find(n => n !== '__Categories') || workbook.SheetNames[0]
        const sheet = workbook.Sheets[sheetName]

        // Convert to JSON, mapping raw values
        const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' })
        const items: ParsedCsvItem[] = []

        rows.forEach((row) => {
          const cleanNumber = (val: any): number => {
            if (val === undefined || val === null) return 0
            const cleaned = String(val).replace(/[^\d.-]/g, '')
            return parseFloat(cleaned) || 0
          }

          const rawItemName =
            row['Pangalan ng Produkto'] ?? row['Pangalan'] ?? row['Item Name'] ?? ''
          const rawCostPrice =
            row['Presyong Gastos (PHP)'] ?? row['Gastos'] ?? row['Cost Price (PHP)'] ?? 0
          const rawSellingPrice =
            row['Presyong Benta (PHP)'] ?? row['Benta'] ?? row['Selling Price (PHP)'] ?? 0
          const rawCategory =
            row['Kategorya'] ?? row['Category'] ?? ''
          const rawQuantity =
            row['Dami'] ?? row['Quantity'] ?? row['Qty'] ?? 1

          const itemName = String(rawItemName).trim()
          const costPrice = cleanNumber(rawCostPrice)
          const sellingPrice = cleanNumber(rawSellingPrice)
          const category = normalizeCategory(String(rawCategory))
          let quantity = parseInt(String(rawQuantity).replace(/[^\d]/g, ''), 10)
          if (isNaN(quantity) || quantity <= 0) {
            quantity = 1
          }

          if (itemName && costPrice > 0 && sellingPrice > 0) {
            items.push({ itemName, costPrice, sellingPrice, category, quantity })
          }
        })

        resolve(items)
      } catch (err) {
        console.error('XLSX parse error:', err)
        reject(err)
      }
    }

    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

// Keep parseCSV as a re-export alias for backwards compatibility (now calls xlsx parser)
export const parseCSV = parseXLSX

