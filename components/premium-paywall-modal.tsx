'use client'

import { useState } from 'react'

interface PremiumPaywallModalProps {
  open: boolean
  onClose: () => void
  onSubmitPayment: (refNum: string) => Promise<void>
}

export function PremiumPaywallModal({ open, onClose, onSubmitPayment }: PremiumPaywallModalProps) {
  const [showInstructions, setShowInstructions] = useState(false)
  const [refNum, setRefNum] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  if (!open) return null

  const handleSubmit = async () => {
    try {
      setError(null)
      setSuccess(null)

      if (!/^\d{13}$/.test(refNum.trim())) {
        setError('Enter a valid 13-digit GCash/Maya reference number.')
        return
      }

      setSubmitting(true)
      await onSubmitPayment(refNum.trim())
      setSuccess('Reference submitted. Awaiting admin verification.')
      setRefNum('')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit payment reference.'
      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-3 sm:px-4">
      <div className="w-full max-w-2xl rounded-xl border border-border bg-card p-4 sm:p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between sm:mb-4">
          <h3 className="text-base font-bold text-foreground">Upgrade to Premium for Bulk (CSV)</h3>
          <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground">
            Close
          </button>
        </div>

        <div className="mb-3 grid gap-2 sm:mb-4 sm:grid-cols-3 sm:gap-3">
          <div className="rounded-lg border border-border bg-muted/20 p-2.5 sm:p-3">
            <p className="text-sm font-semibold text-foreground">Unlimited Batch Uploads</p>
            <p className="mt-1 text-xs text-muted-foreground">No limit on inventory sheet uploads.</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/20 p-2.5 sm:p-3">
            <p className="text-sm font-semibold text-foreground">Inline Sandbox Editing</p>
            <p className="mt-1 text-xs text-muted-foreground">Edit Qty, Cost, and Price directly in the table.</p>
          </div>
          <div className="rounded-lg border border-border bg-muted/20 p-2.5 sm:p-3">
            <p className="text-sm font-semibold text-foreground">Excel Multi-Tab Exports</p>
            <p className="mt-1 text-xs text-muted-foreground">Clean `.xlsx` reports ready to share and review.</p>
          </div>
        </div>

        <div className="mb-3 rounded-lg border border-border sm:mb-4">
          <button
            onClick={() => setShowInstructions((v) => !v)}
            className="flex w-full items-center justify-between px-3 py-2.5 text-left sm:px-4 sm:py-3"
          >
            <span className="text-sm font-semibold text-foreground">Pay with GCash / Maya</span>
            <span className="text-xs text-muted-foreground">{showInstructions ? 'Hide' : 'Show'}</span>
          </button>
          {showInstructions && (
            <div className="space-y-2.5 border-t border-border px-3 py-3 sm:space-y-3 sm:px-4">
              <div className="rounded-md border border-border bg-background p-2.5 sm:p-3">
                <div className="mx-auto w-full max-w-[260px] sm:max-w-xs">
                  <div className="aspect-square w-full rounded-md bg-muted/20 p-2">
                    <img
                      src="/gcash-qr.png"
                      alt="GCash QR for MarginGuard PH payment"
                      className="h-full w-full rounded object-contain"
                    />
                  </div>
                </div>
              </div>
              <div className="rounded-md border border-primary/40 bg-primary/5 p-2.5 text-center sm:p-3">
                <p className="text-xs text-muted-foreground">Send your payment to this GCash number:</p>
                <p className="mt-1 text-base font-black tracking-wide text-foreground">09674638941</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Send your payment to the merchant wallet, then enter the 13-digit reference number here to queue it
                for admin verification.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-2.5 sm:space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            GCash/Maya Reference Number
          </label>
          <input
            value={refNum}
            onChange={(e) => setRefNum(e.target.value)}
            inputMode="numeric"
            maxLength={13}
            placeholder="e.g., 1234567890123"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          {success && <p className="text-xs text-emerald-400">{success}</p>}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit for Verification'}
          </button>
        </div>
      </div>
    </div>
  )
}
