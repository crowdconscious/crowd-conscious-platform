'use client'

import React from 'react'
import { 
  HeartIcon, 
  CheckCircleIcon, 
  ExclamationTriangleIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline'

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
  const [message, setMessage] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [errors, setErrors] = React.useState<{[key: string]: string}>({})
  const [success, setSuccess] = React.useState(false)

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
    setMessage('')
    setErrors({})
    setSuccess(false)
  }

  function validateForm() {
    const newErrors: {[key: string]: string} = {}

    if (!sponsorName.trim()) {
      newErrors.sponsorName = 'Organization name is required'
    }

    if (!sponsorEmail.trim()) {
      newErrors.sponsorEmail = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sponsorEmail.trim())) {
      newErrors.sponsorEmail = 'Please enter a valid email address'
    }

    const numAmount = Number(amount)
    if (!amount || numAmount <= 0) {
      newErrors.amount = 'Please enter a valid amount'
    } else if (numAmount > remainingAmount * 1.1) {
      newErrors.amount = `Maximum amount is ${new Intl.NumberFormat('en-US', { 
        style: 'currency', 
        currency: need?.currency || 'USD' 
      }).format(remainingAmount * 1.1)}`
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  React.useEffect(() => {
    if (need) {
      setCurrency(need.currency)
    }
  }, [need])

  async function handleSubmit() {
    if (!need || !validateForm()) {
      return
    }

    setSubmitting(true)
    setErrors({})

    try {
      const numAmount = Number(amount)
      const res = await fetch(`/api/communities/${communityId}/needs/${need.id}/sponsor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: numAmount,
          currency,
          sponsor_name: sponsorName.trim(),
          sponsor_email: sponsorEmail.trim(),
          message: message.trim() || null
        })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to submit sponsorship')
      }

      setSuccess(true)
      // Auto-close after showing success message
      setTimeout(() => {
        resetForm()
        onClose()
      }, 2000)
    } catch (e: any) {
      console.error('Sponsorship submission error:', e)
      setErrors({ submit: e?.message || 'Failed to submit sponsorship request. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  if (!open || !need) return null

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full text-center">
          <CheckCircleIcon className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-green-700 dark:text-green-400 mb-2">
            Sponsorship Request Submitted!
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Thank you for your generous offer! The community will review your sponsorship request and get back to you soon.
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            This window will close automatically...
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <HeartIcon className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-semibold text-high-contrast">Submit Sponsorship Request</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
          >
            <XMarkIcon className="h-5 w-5 text-medium-contrast" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Error Display */}
          {errors.submit && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-medium text-red-800 dark:text-red-400">Request Submission Failed</h4>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">{errors.submit}</p>
              </div>
            </div>
          )}

          {/* Need Summary */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
            <h4 className="font-semibold text-lg text-high-contrast mb-3">{need.title}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-sm text-medium-contrast mb-1">Funding Goal</div>
                <div className="text-2xl font-bold text-primary">
                  {new Intl.NumberFormat('en-US', { 
                    style: 'currency', 
                    currency: need.currency 
                  }).format(need.funding_goal)}
                </div>
              </div>
              <div>
                <div className="text-sm text-medium-contrast mb-1">Progress</div>
                <div className="text-2xl font-bold text-high-contrast">{need.funding_percentage}%</div>
              </div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(need.funding_percentage, 100)}%` }}
              />
            </div>
            <div className="text-sm text-medium-contrast">
              <span className="font-medium text-high-contrast">
                {new Intl.NumberFormat('en-US', { 
                  style: 'currency', 
                  currency: need.currency 
                }).format(remainingAmount)}
              </span> remaining to reach the goal
            </div>
          </div>

          {/* Sponsor Information */}
          <div className="space-y-4">
            <h5 className="text-lg font-semibold text-high-contrast border-b border-gray-200 dark:border-gray-700 pb-2">
              Your Information
            </h5>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-high-contrast mb-2">
                  Organization/Brand Name *
                </label>
                <input 
                  className={`w-full px-4 py-3 border rounded-lg bg-white dark:bg-gray-700 text-high-contrast placeholder-medium-contrast focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors ${
                    errors.sponsorName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                  value={sponsorName} 
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="Your Company Name"
                />
                {errors.sponsorName && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.sponsorName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-high-contrast mb-2">
                  Contact Email *
                </label>
                <input 
                  type="email"
                  className={`w-full px-4 py-3 border rounded-lg bg-white dark:bg-gray-700 text-high-contrast placeholder-medium-contrast focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors ${
                    errors.sponsorEmail ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                  value={sponsorEmail} 
                  onChange={(e) => setSponsorEmail(e.target.value)}
                  placeholder="contact@company.com"
                />
                {errors.sponsorEmail && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.sponsorEmail}</p>
                )}
              </div>
            </div>
          </div>

          {/* Sponsorship Amount */}
          <div className="space-y-4">
            <h5 className="text-lg font-semibold text-high-contrast border-b border-gray-200 dark:border-gray-700 pb-2">
              Sponsorship Request Amount
            </h5>
            
            {/* Quick Amount Buttons */}
            {suggestedAmounts.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-medium-contrast mb-3">
                  Quick Select (or enter custom amount below):
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {suggestedAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`p-3 rounded-lg border-2 transition-all text-center hover:border-primary hover:bg-primary/5 ${
                        Number(amount) === amt 
                          ? 'border-primary bg-primary/10 text-primary' 
                          : 'border-gray-300 dark:border-gray-600 text-medium-contrast'
                      }`}
                      onClick={() => setAmount(amt.toString())}
                    >
                      <div className="font-semibold">
                        {new Intl.NumberFormat('en-US', { 
                          style: 'currency', 
                          currency: need.currency,
                          minimumFractionDigits: 0 
                        }).format(amt)}
                      </div>
                      <div className="text-xs mt-1">
                        {amt === suggestedAmounts[0] && '25%'}
                        {amt === suggestedAmounts[1] && '50%'}
                        {amt === suggestedAmounts[2] && '75%'}
                        {amt === suggestedAmounts[3] && '100%'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-high-contrast mb-2">
                Custom Amount *
              </label>
              <div className="flex gap-3">
                <div className="flex-1">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-medium-contrast font-medium">
                      {need.currency === 'USD' ? '$' : '$'}
                    </span>
                    <input 
                      type="number"
                      className={`w-full pl-8 pr-4 py-4 text-lg border rounded-lg bg-white dark:bg-gray-700 text-high-contrast placeholder-medium-contrast focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors ${
                        errors.amount ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                      value={amount} 
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0"
                      min="1"
                      max={remainingAmount * 1.1}
                    />
                  </div>
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.amount}</p>
                  )}
                </div>
                <div className="w-24">
                  <select 
                    className="w-full px-3 py-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-high-contrast focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors"
                    value={currency} 
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value={need.currency}>{need.currency}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Optional Message */}
          <div>
            <h5 className="text-lg font-semibold text-high-contrast border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">
              Additional Message (Optional)
            </h5>
            <textarea 
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-high-contrast placeholder-medium-contrast focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-colors resize-none"
              rows={4} 
              value={message} 
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the community why you want to support this initiative... (optional)"
              maxLength={300}
            />
            <div className="mt-1 text-xs text-medium-contrast text-right">
              {message.length}/300 characters
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <HeartIcon className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h6 className="font-semibold text-high-contrast mb-2">How Sponsorship Requests Work</h6>
                <ol className="text-medium-contrast text-sm space-y-2">
                  <li className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-primary text-white rounded-full flex-shrink-0 mt-0.5">1</span>
                    Your sponsorship request will be reviewed by community leaders
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-primary text-white rounded-full flex-shrink-0 mt-0.5">2</span>
                    Once approved, you'll receive secure payment instructions
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-primary text-white rounded-full flex-shrink-0 mt-0.5">3</span>
                    Funding progress updates automatically when payment is confirmed
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium bg-primary text-white rounded-full flex-shrink-0 mt-0.5">4</span>
                    Track impact and get recognition for your contribution
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-6">
          <div className="flex flex-col sm:flex-row gap-3 sm:justify-end">
            <button 
              className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-medium-contrast bg-white dark:bg-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button 
              className="px-8 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 font-semibold"
              onClick={handleSubmit}
              disabled={submitting || !amount || !sponsorName.trim() || !sponsorEmail.trim()}
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <HeartIcon className="h-5 w-5" />
                  Submit Sponsorship Request
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
