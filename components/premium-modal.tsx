'use client'

import { useState } from 'react'
import { X, Check, Loader2, QrCode, Copy } from 'lucide-react'
import { useSubscription } from '@/context/SubscriptionContext'

interface PremiumModalProps {
  onClose?: () => void
}

function QrImageFallback() {
  const [imageError, setImageError] = useState(false)

  if (imageError) {
    return (
      <div className="text-center text-muted-foreground p-4">
        <QrCode className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <span className="text-xs">Merchant QR Code Placeholder</span>
      </div>
    )
  }

  return (
    <img
      src="/gcash-qr.png"
      alt="GCash QR Code"
      onError={() => setImageError(true)}
      className="w-full h-full object-contain"
    />
  )
}

export function PremiumModal({ onClose }: PremiumModalProps) {
  const { submitGcashPayment } = useSubscription()
  const [refNum, setRefNum] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCopy = (num: string) => {
    navigator.clipboard.writeText(num)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const result = await submitGcashPayment(refNum)
    if (result.success) {
      setSuccess(true)
    } else {
      setError(result.error || 'Failed to submit payment')
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 overflow-y-auto py-8">
      <div className="w-full max-w-lg bg-card rounded-xl shadow-2xl border border-border overflow-hidden my-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-border bg-muted/30">
          <div>
            <h2 className="text-2xl font-bold font-heading text-foreground">Upgrade to Pro</h2>
            <p className="text-xs text-muted-foreground mt-1">Unlock Bulk (Multiple Products) processing.</p>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground transition-colors rounded-full hover:bg-muted cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-6">
          {/* Value Props */}
          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-green-500/20 p-1 rounded-full"><Check className="w-4 h-4 text-emerald-400" /></div>
              <div>
                <h4 className="font-semibold text-foreground text-sm">Unlock Bulk (Multiple Products) processing</h4>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-green-500/20 p-1 rounded-full"><Check className="w-4 h-4 text-emerald-400" /></div>
              <div>
                <h4 className="font-semibold text-foreground text-sm">Unlimited Batch File Loads — Process thousands of SKUs in one go</h4>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-green-500/20 p-1 rounded-full"><Check className="w-4 h-4 text-emerald-400" /></div>
              <div>
                <h4 className="font-semibold text-foreground text-sm">Sandbox Inline Column Updates — Edit Dami, Gastos, Benta interactively</h4>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-green-500/20 p-1 rounded-full"><Check className="w-4 h-4 text-emerald-400" /></div>
              <div>
                <h4 className="font-semibold text-foreground text-sm">Clean Multi-Tab Excel (.xlsx) Downloads — Export premium dashboard summaries</h4>
              </div>
            </div>
          </div>

          {/* Price Callout */}
          <div className="bg-secondary border border-border/80 rounded-xl p-4 mb-6 text-center">
            <span className="text-3xl font-bold font-heading text-primary font-mono">₱149</span>
            <span className="text-foreground font-semibold ml-2 text-sm">&mdash; Pro Lifetime Pass</span>
            <p className="text-xs text-muted-foreground mt-1">
              (Isang bayad lang, walang monthly fees.)
            </p>
          </div>

          {/* Payment Instructions Exposed */}
          <div className="border border-border rounded-lg mb-6 overflow-hidden bg-background">
            <div className="p-4">
              <div className="flex flex-col items-center justify-center space-y-4">
                <div className="w-48 h-48 bg-muted flex items-center justify-center rounded-lg border border-border overflow-hidden">
                  <QrImageFallback />
                </div>
                <ol className="text-sm text-muted-foreground list-decimal pl-4 space-y-1.5 w-full">
                  <li>Open your GCash or Maya app.</li>
                  <li>
                    Scan the QR code above or send ₱149 to{" "}
                    <span className="inline-flex items-center gap-1 bg-muted/60 px-2 py-0.5 rounded border border-border">
                      <a href="tel:09674638941" className="font-mono font-bold text-foreground hover:underline">0967-463-8941</a>
                      <button
                        type="button"
                        onClick={() => handleCopy('09674638941')}
                        className="p-1 hover:bg-muted rounded transition-colors text-muted-foreground hover:text-foreground focus:outline-none"
                        title="Copy Number"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {copied && <span className="text-[10px] text-emerald-500 font-semibold ml-1">Copied!</span>}
                    </span>
                  </li>
                  <li>Save the 13-digit Reference Number from your receipt.</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Frictionless Verification Ledger */}
          {success ? (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6 text-center">
              <Check className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <h3 className="font-bold text-foreground text-lg mb-1">Payment Submitted!</h3>
              <p className="text-sm text-muted-foreground">
                Your reference number has been received. Our admin team will verify and activate your Pro access shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  13-Digit GCash Reference Number
                </label>
                <input
                  type="text"
                  value={refNum}
                  onChange={(e) => setRefNum(e.target.value.replace(/[^0-9]/g, '').slice(0, 13))}
                  required
                  pattern="[0-9]{13}"
                  maxLength={13}
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 text-center font-mono tracking-widest text-lg"
                  placeholder="0000000000000"
                />
              </div>

              {error && (
                <div className="text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md p-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || refNum.length !== 13}
                className={`w-full font-semibold py-3 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 ${
                  refNum.length === 13
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold'
                    : 'bg-primary text-primary-foreground hover:bg-primary/90'
                }`}
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit for Verification'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
