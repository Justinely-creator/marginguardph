'use client'

import { getSupabaseBrowserClient } from '@/lib/supabase-client'
import { useState } from 'react'

type AuthTab = 'login' | 'signup'

interface AuthModalProps {
  open: boolean
  onClose: () => void
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<AuthTab>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  if (!open) return null

  const handleSubmit = async () => {
    try {
      setSubmitting(true)
      setError(null)
      setSuccess(null)
      const supabase = getSupabaseBrowserClient()

      if (activeTab === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
        if (signInError) throw signInError
        setSuccess('Naka-login ka na. Pwede mo na i-unlock ang Maramihan.')
        onClose()
        return
      }

      const { error: signUpError } = await supabase.auth.signUp({ email, password })
      if (signUpError) throw signUpError
      setSuccess('Account created. Check your inbox if confirmation is required.')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'May error sa authentication.'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-foreground">I-unlock ang Maramihan (CSV Bulk)</h3>
          <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground">
            Isara
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-lg border border-border p-1">
          <button
            onClick={() => setActiveTab('login')}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'login' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
            }`}
          >
            Mag-login
          </button>
          <button
            onClick={() => setActiveTab('signup')}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
              activeTab === 'signup' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
            }`}
          >
            Gumawa ng Account
          </button>
        </div>

        <div className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          {success && <p className="text-xs text-emerald-400">{success}</p>}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {submitting ? 'Nagpoproseso...' : activeTab === 'login' ? 'Mag-login' : 'Gumawa ng Account'}
          </button>
        </div>
      </div>
    </div>
  )
}
