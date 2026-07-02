'use client'

import { submitGcashPaymentAction } from '@/app/actions/subscription'
import { getSupabaseBrowserClient } from '@/lib/supabase-client'
import type { User } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

interface SubscriptionContextValue {
  user: User | null
  isPremium: boolean
  loading: boolean
  submitGcashPayment: (refNum: string) => Promise<void>
  refreshSubscription: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined)

async function loadProfilePremium(userId: string): Promise<boolean> {
  try {
    const supabase = getSupabaseBrowserClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('is_premium')
      .eq('id', userId)
      .single<{ is_premium: boolean }>()

    if (error) {
      return false
    }

    return Boolean(data?.is_premium)
  } catch {
    return false
  }
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isPremium, setIsPremium] = useState(false)
  const [loading, setLoading] = useState(true)

  const refreshSubscription = useCallback(async () => {
    try {
      const supabase = getSupabaseBrowserClient()
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()

      setUser(currentUser)

      if (!currentUser) {
        setIsPremium(false)
        return
      }

      const premium = await loadProfilePremium(currentUser.id)
      setIsPremium(premium)
    } catch {
      setUser(null)
      setIsPremium(false)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const bootstrap = async () => {
      try {
        const supabase = getSupabaseBrowserClient()
        const {
          data: { session },
        } = await supabase.auth.getSession()

        if (!isMounted) return

        const sessionUser = session?.user ?? null
        setUser(sessionUser)

        if (sessionUser) {
          const premium = await loadProfilePremium(sessionUser.id)
          if (isMounted) {
            setIsPremium(premium)
          }
        } else {
          setIsPremium(false)
        }
      } catch {
        if (isMounted) {
          setUser(null)
          setIsPremium(false)
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    bootstrap()

    let cleanup = () => {}

    try {
      const supabase = getSupabaseBrowserClient()
      const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        const nextUser = session?.user ?? null
        setUser(nextUser)
        if (!nextUser) {
          setIsPremium(false)
          setLoading(false)
          return
        }

        setLoading(true)
        const premium = await loadProfilePremium(nextUser.id)
        setIsPremium(premium)
        setLoading(false)
      })

      cleanup = () => authListener.subscription.unsubscribe()
    } catch {
      if (isMounted) {
        setUser(null)
        setIsPremium(false)
      }
      cleanup = () => {}
    }

    return () => {
      isMounted = false
      cleanup()
    }
  }, [])

  const submitGcashPayment = useCallback(async (refNum: string) => {
    const supabase = getSupabaseBrowserClient()
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session?.access_token) {
      throw new Error('Kailangan munang mag-login.')
    }

    await submitGcashPaymentAction({
      refNum,
      accessToken: session.access_token,
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      isPremium,
      loading,
      submitGcashPayment,
      refreshSubscription,
    }),
    [isPremium, loading, refreshSubscription, submitGcashPayment, user]
  )

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>
}

export function useSubscription() {
  const context = useContext(SubscriptionContext)
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider')
  }

  return context
}
