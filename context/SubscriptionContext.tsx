'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

interface SubscriptionContextType {
  user: User | null
  isPremium: boolean
  loading: boolean
  submitGcashPayment: (refNum: string) => Promise<{ success: boolean; error?: string }>
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined)

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isPremium, setIsPremium] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    // Check active session
    const checkUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUser(session.user)
          await fetchProfile(session.user.id)
        } else {
          setLoading(false)
        }
      } catch (error) {
        console.error('Error fetching session:', error)
        setLoading(false)
      }
    }

    checkUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user)
        await fetchProfile(session.user.id)
      } else {
        setUser(null)
        setIsPremium(false)
        setLoading(false)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('is_premium')
        .eq('id', userId)
        .single()

      if (error) {
        if (error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error.message || error)
        }
      } else if (data) {
        setIsPremium(data.is_premium || false)
      }
    } catch (error) {
      console.error('Error in fetchProfile:', error)
    } finally {
      setLoading(false)
    }
  }

  const submitGcashPayment = useCallback(async (refNum: string) => {
    if (!user) return { success: false, error: 'Not authenticated' }
    if (!refNum || refNum.trim() === '') return { success: false, error: 'Reference number is required' }

    try {
      const { error } = await supabase
        .from('payment_submissions')
        .insert([{ user_id: user.id, reference_number: refNum.trim() }])

      if (error) {
        console.error('Payment submission error:', error)
        return { success: false, error: error.message }
      }
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message || 'An error occurred' }
    }
  }, [user])

  return (
    <SubscriptionContext.Provider value={{ user, isPremium, loading, submitGcashPayment }}>
      {children}
    </SubscriptionContext.Provider>
  )
}

export const useSubscription = () => {
  const context = useContext(SubscriptionContext)
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider')
  }
  return context
}
