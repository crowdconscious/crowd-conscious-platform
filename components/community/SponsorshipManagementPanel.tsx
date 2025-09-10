'use client'

import React from 'react'

type Sponsorship = {
  id: string
  sponsor_name: string
  sponsor_type: string
  amount: number
  currency: string
  message: string | null
  status: 'pending' | 'approved' | 'rejected' | 'paid' | 'completed'
  created_at: string
  users: { email: string }
}

export default function SponsorshipManagementPanel({ 
  needId, 
  communityId,
  canManage = false 
}: { 
  needId: string
  communityId: string
  canManage?: boolean 
}) {
  const [sponsorships, setSponsorships] = React.useState<Sponsorship[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function loadSponsorships() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/communities/${communityId}/needs/${needId}/sponsor`)
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Failed to load sponsorships')
      setSponsorships(data?.sponsorships || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load sponsorships')
    } finally {
      setLoading(false)
    }
  }

  async function handleApproval(sponsorshipId: string, action: 'approve' | 'reject') {
    if (!window.confirm(`Are you sure you want to ${action} this sponsorship?`)) return

    try {
      setError(null)
      const res = await fetch(`/api/communities/${communityId}/needs/${needId}/approve-sponsorship`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sponsorship_id: sponsorshipId, 
          action,
          rejection_reason: action === 'reject' ? 'Rejected by community admin' : null
        })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || `Failed to ${action} sponsorship`)

      alert(`Sponsorship ${action}d successfully!`)
      loadSponsorships() // Reload to show updated status
    } catch (e: any) {
      alert(e?.message || `Failed to ${action} sponsorship`)
    }
  }

  React.useEffect(() => { loadSponsorships() }, [needId, communityId])

  if (loading) return <div className="text-sm text-medium-contrast">Loading sponsorships…</div>
  if (error) return <div className="text-sm text-red-600">{error}</div>
  if (sponsorships.length === 0) return <div className="text-sm text-medium-contrast">No sponsorships yet</div>

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    paid: 'bg-blue-100 text-blue-800',
    completed: 'bg-purple-100 text-purple-800'
  }

  return (
    <div className="space-y-3">
      <h4 className="font-medium text-high-contrast">Sponsorships ({sponsorships.length})</h4>
      
      {sponsorships.map((sponsorship) => (
        <div key={sponsorship.id} className="card p-4 border-l-4 border-teal-500">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="font-medium">{sponsorship.sponsor_name}</div>
              <div className="text-sm text-medium-contrast">
                {sponsorship.sponsor_type} • {sponsorship.users?.email}
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-lg">
                {new Intl.NumberFormat('en-US', { 
                  style: 'currency', 
                  currency: sponsorship.currency 
                }).format(sponsorship.amount)}
              </div>
              <span className={`px-2 py-1 text-xs rounded ${statusColors[sponsorship.status]}`}>
                {sponsorship.status}
              </span>
            </div>
          </div>

          {sponsorship.message && (
            <div className="text-sm text-medium-contrast mb-3 p-2 bg-gray-50 dark:bg-gray-800 dark:bg-gray-800 rounded">
              "{sponsorship.message}"
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="text-xs text-medium-contrast">
              {new Date(sponsorship.created_at).toLocaleDateString()} at {new Date(sponsorship.created_at).toLocaleTimeString()}
            </div>
            
            {canManage && sponsorship.status === 'pending' && (
              <div className="flex gap-2">
                <button 
                  className="btn btn-outline text-xs"
                  onClick={() => handleApproval(sponsorship.id, 'reject')}
                >
                  Reject
                </button>
                <button 
                  className="btn btn-primary text-xs"
                  onClick={() => handleApproval(sponsorship.id, 'approve')}
                >
                  Approve
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
