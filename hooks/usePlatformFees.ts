'use client'

import { useState, useEffect, useCallback } from 'react'
import { platformFees, type PlatformType, type PlatformFeeConfig, type CategoryType, type MarketingProgramConfig } from '@/config/fees'

export type CustomFees = Record<PlatformType, PlatformFeeConfig>

const STORAGE_KEY = 'marginguard_custom_fees'

function cloneDefaults(): CustomFees {
  return JSON.parse(JSON.stringify(platformFees))
}

// Deep-merge stored platform config with current defaults.
// Ensures new fields (e.g. marketingProgram) added in later schema
// versions are always present, even if localStorage has stale data.
function mergeWithDefaults(stored: CustomFees): CustomFees {
  const defaults = cloneDefaults()
  const platforms: PlatformType[] = ['shopee', 'lazada', 'tiktok']
  const merged: CustomFees = cloneDefaults()

  for (const p of platforms) {
    merged[p] = {
      ...defaults[p],
      ...stored[p],
      // Always deep-merge nested marketingProgram
      marketingProgram: {
        ...defaults[p].marketingProgram,
        ...(stored[p]?.marketingProgram ?? {}),
      },
      // Always deep-merge categoryCommission (may have new slugs)
      categoryCommission: {
        ...defaults[p].categoryCommission,
        ...(stored[p]?.categoryCommission ?? {}),
      },
    }
  }
  return merged
}

function loadFromStorage(): CustomFees | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CustomFees
    if (parsed.shopee && parsed.lazada && parsed.tiktok) {
      return mergeWithDefaults(parsed)
    }
    return null
  } catch {
    return null
  }
}

export function usePlatformFees() {
  const [fees, setFees] = useState<CustomFees>(cloneDefaults)
  const [isCustomized, setIsCustomized] = useState(false)

  useEffect(() => {
    const stored = loadFromStorage()
    if (stored) {
      setFees(stored)
      setIsCustomized(true)
    }
  }, [])

  // Update a top-level numeric scalar field on a platform
  const updateField = useCallback(
    (
      platform: PlatformType,
      field: keyof Omit<PlatformFeeConfig, 'categoryCommission' | 'marketingProgram'>,
      value: number
    ) => {
      setFees(prev => ({
        ...prev,
        [platform]: { ...prev[platform], [field]: Math.max(0, value) },
      }))
    },
    []
  )

  // Update a nested marketingProgram field
  const updateMarketingField = useCallback(
    (platform: PlatformType, field: keyof MarketingProgramConfig, value: number) => {
      setFees(prev => ({
        ...prev,
        [platform]: {
          ...prev[platform],
          marketingProgram: {
            ...prev[platform].marketingProgram,
            [field]: Math.max(0, value),
          },
        },
      }))
    },
    []
  )

  // Update a single category commission
  const updateCategoryCommission = useCallback(
    (platform: PlatformType, category: CategoryType, value: number) => {
      setFees(prev => ({
        ...prev,
        [platform]: {
          ...prev[platform],
          categoryCommission: {
            ...prev[platform].categoryCommission,
            [category]: Math.max(0, value),
          },
        },
      }))
    },
    []
  )

  const saveToStorage = useCallback((draft: CustomFees) => {
    setFees(draft)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
    setIsCustomized(true)
  }, [])

  const resetToDefaults = useCallback(() => {
    const defaults = cloneDefaults()
    setFees(defaults)
    localStorage.removeItem(STORAGE_KEY)
    setIsCustomized(false)
    return defaults
  }, [])

  return {
    fees,
    setFees,
    isCustomized,
    updateField,
    updateMarketingField,
    updateCategoryCommission,
    saveToStorage,
    resetToDefaults,
  }
}
