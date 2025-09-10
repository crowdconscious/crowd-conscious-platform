'use client'

import React from 'react'

type CommunityNeed = {
  id: string
  title: string
  funding_goal: number
  current_funding: number
  currency: string
  funding_percentage: number
}

export default function SponsorshipModal({ 
  open, 
  onClose, 
  need,
  communityId
}: { 
  open: boolean
  onClose: () => void
  need: CommunityNeed | null
  communityId: string
}) {
  const [amount, setAmount] = React.useState('')
  const [currency, setCurrency] = React.useState(need?.currency || 'USD')
  const [sponsorName, setSponsorName] = React.useState('')
  const [sponsorEmail, setSponsorEmail] = React.useState('')
  const [sponsorType, setSponsorType] = React.useState('business')
  const [message, setMessage] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)

  const remainingAmount = need ? need.funding_goal - need.current_funding : 0
  const suggestedAmounts = need ? [
    Math.round(remainingAmount * 0.25),
    Math.round(remainingAmount * 0.5),
    Math.round(remainingAmount * 0.75),
    Math.round(remainingAmount)
  ].filter(amt => amt > 0) : []

  function resetForm() {
    setAmount('')
    setCurrency(need?.currency || 'USD')
    setSponsorName('')
    setSponsorEmail('')
    setSponsorType('business')
    setMessage('')
  }

  React.useEffect(() => {
    if (need) {
      setCurrency(need.currency)
    }
  }, [need])

  async function handleSubmit() {
    if (!need || !amount || !sponsorName.trim() || !sponsorEmail.trim()) {
      alert('Please fill in all required fields')
      return
    }

    const numAmount = Number(amount)
    if (numAmount <= 0 || numAmount > remainingAmount * 1.1) {
      alert(`Amount must be between $1 and $${Math.round(remainingAmount * 1.1)}`)
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch(`/api/communities/${communityId}/needs/${need.id}/sponsor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numAmount,
          currency,
          sponsor_name: sponsorName.trim(),
          sponsor_email: sponsorEmail.trim(),
          sponsor_type: sponsorType,
          message: message.trim() || null
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Failed to submit sponsorship')

      alert('Sponsorship submitted successfully! The community will review your request.')
      resetForm()
      onClose()
    } catch (e: any) {
      alert(e?.message || 'Failed to submit sponsorship')
    } finally {
      setSubmitting(false)
    }
  }

  if (!open || !need) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Sponsor Community Need</h3>
        
        {/* Need Summary */}
        <div className="card p-4 mb-6 bg-gray-50 dark:bg-gray-800 dark:bg-gray-800">
          <h4 className="font-medium mb-2">{need.title}</h4>
          <div className="flex items-center justify-between text-sm mb-2">
            <span>Goal: {new Intl.NumberFormat('en-US', { 
              style: 'currency', 
              currency: need.currency 
            }).format(need.funding_goal)}</span>
            <span>{need.funding_percentage}% funded</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-teal-600 h-2 rounded-full"
              style={{ width: `${Math.min(need.funding_percentage, 100)}%` }}
            />
          </div>
          <div className="text-xs text-gray-600 mt-2">
            Remaining: {new Intl.NumberFormat('en-US', { 
              style: 'currency', 
              currency: need.currency 
            }).format(remainingAmount)}
          </div>
        </div>

        <div className="space-y-4">
          {/* Sponsor Details */}
          <div>
            <label className="block text-sm font-medium text-high-contrast mb-2">
              Organization/Brand Name *
            </label>
            <input 
              className="input w-full" 
              value={sponsorName} 
              onChange={(e) => setSponsorName(e.target.value)}
              placeholder="Your Company Name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-high-contrast mb-2">
              Contact Email *
            </label>
            <input 
              type="email"
              className="input w-full" 
              value={sponsorEmail} 
              onChange={(e) => setSponsorEmail(e.target.value)}
              placeholder="contact@company.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-high-contrast mb-2">
              Sponsor Type
            </label>
            <select 
              className="input w-full" 
              value={sponsorType} 
              onChange={(e) => setSponsorType(e.target.value)}
            >
              <option value="business">Business</option>
              <option value="organization">Non-profit Organization</option>
              <option value="individual">Individual Donor</option>
            </select>
          </div>

          {/* Sponsorship Amount */}
          <div>
            <label className="block text-sm font-medium text-high-contrast mb-2">
              Sponsorship Amount *
            </label>
            <div className="flex gap-2 mb-3">
              <input 
                type="number"
                className="input flex-1" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                min="1"
                max={remainingAmount * 1.1}
              />
              <select 
                className="input w-20" 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="USD">USD</option>
                <option value="MXN">MXN</option>
              </select>
            </div>

            {/* Quick Amount Buttons */}
            {suggestedAmounts.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {suggestedAmounts.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className="btn btn-outline text-xs"
                    onClick={() => setAmount(amt.toString())}
                  >
                    {new Intl.NumberFormat('en-US', { 
                      style: 'currency', 
                      currency: need.currency,
                      minimumFractionDigits: 0 
                    }).format(amt)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Optional Message */}
          <div>
            <label className="block text-sm font-medium text-high-contrast mb-2">
              Message (Optional)
            </label>
            <textarea 
              className="input w-full" 
              rows={3} 
              value={message} 
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Why do you want to sponsor this initiative?"
              maxLength={300}
            />
          </div>
        </div>

        {/* Info Box */}
        <div className="card p-3 mt-4 bg-teal-50 dark:bg-teal-900/20 text-sm">
          <div className="font-medium text-high-contrast mb-1">How it works:</div>
          <ol className="text-medium-contrast text-xs space-y-1">
            <li>1. Your sponsorship request will be reviewed by community leaders</li>
            <li>2. Once approved, you'll receive payment instructions</li>
            <li>3. Funding progress updates automatically when payment is confirmed</li>
            <li>4. Track impact and get recognition for your contribution</li>
          </ol>
        </div>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button 
            className="btn btn-primary" 
            onClick={handleSubmit}
            disabled={submitting || !amount || !sponsorName.trim() || !sponsorEmail.trim()}
          >
            {submitting ? 'Submitting…' : 'Submit Sponsorship'}
          </button>
        </div>
      </div>
    </div>
  )
}
