'use server'

import { createClient } from '@supabase/supabase-js'

const REF_PATTERN = /^\d{13}$/

interface SubmitPaymentInput {
  refNum: string
  accessToken: string
}

export async function submitGcashPaymentAction({ refNum, accessToken }: SubmitPaymentInput) {
  const cleanedRef = refNum.trim()
  if (!REF_PATTERN.test(cleanedRef)) {
    throw new Error('Kailangang 13-digit ang reference number.')
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
    throw new Error('Supabase environment variables are not configured.')
  }

  const authClient = createClient(supabaseUrl, supabaseAnonKey)
  const {
    data: { user },
    error: authError,
  } = await authClient.auth.getUser(accessToken)

  if (authError || !user) {
    throw new Error('Hindi ma-validate ang session. Mag-login ulit.')
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  const { error: insertError } = await adminClient.from('payment_submissions').insert({
    user_id: user.id,
    reference_number: cleanedRef,
  })

  if (insertError) {
    throw new Error(insertError.message)
  }

  return { ok: true }
}
