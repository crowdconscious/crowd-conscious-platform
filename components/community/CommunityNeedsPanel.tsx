'use client'

import React from 'react'
import CreateNeedModal from '@/components/community/CreateNeedModal'
import SponsorshipModal from '@/components/community/SponsorshipModal'
import SponsorshipManagementPanel from '@/components/community/SponsorshipManagementPanel'

type CommunityNeed = {
  id: string
  title: string
  description: string
  funding_goal: number
  current_funding: number
  currency: string
  core_values: string[]
  impact_metrics: Record<string, any>
  status: 'proposed' | 'validated' | 'active' | 'funded' | 'completed' | 'cancelled'
  urgency_level: 'low' | 'medium' | 'high' | 'critical'
  deadline: string | null
  location_specific: string | null
  created_at: string
  funding_percentage: number
  created_by_name: string
}

type UserRole = {
  role: 'founder' | 'admin' | 'validator' | 'member'
  voting_power: number
}

const urgencyColors = {
  low: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200'
}

const statusColors = {
  proposed: 'bg-gray-100 dark:bg-gray-700 text-gray-800',
  validated: 'bg-blue-100 text-blue-800',
  active: 'bg-green-100 text-green-800', 
  funded: 'bg-purple-100 text-purple-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800'
}

const coreValueNames = {
  clean_air: 'Clean Air',
  clean_water: 'Clean Water', 
  safe_cities: 'Safe Cities',
  zero_waste: 'Zero Waste',
  fair_trade: 'Fair Trade'
}

export default function CommunityNeedsPanel({ 
  communityId, 
  isMember, 
  userRole 
}: { 
  communityId: string
  isMember: boolean
  userRole?: UserRole | null 
}) {
  const [needs, setNeeds] = React.useState<CommunityNeed[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [sponsorshipModal, setSponsorshipModal] = React.useState<CommunityNeed | null>(null)
  const [expandedNeed, setExpandedNeed] = React.useState<string | null>(null)

  const canCreateNeeds = isMember
  const canValidateNeeds = userRole?.role === 'founder' || userRole?.role === 'admin'

  async function loadNeeds() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/communities/${communityId}/needs`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to load needs')
      setNeeds(data?.needs || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load needs')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { loadNeeds() }, [communityId])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-foreground">Community Needs</h3>
          <p className="text-muted-foreground mt-1">
            Funding requests to create positive impact in your community
          </p>
        </div>
        <button 
          className={`btn ${canCreateNeeds ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => canCreateNeeds && setOpen(true)} 
          disabled={!canCreateNeeds}
        >
          {canCreateNeeds ? 'Create Need' : 'Join to Create'}
        </button>
      </div>

      {error && <div className="card p-3 mb-4 text-sm text-red-600">{error}</div>}

      {loading ? (
        <div className="text-sm text-foreground">Loading needs…</div>
      ) : needs.length === 0 ? (
        <div className="text-center p-8">
          <div className="text-foreground mb-4">No funding needs yet</div>
          <p className="text-sm text-muted-foreground">
            Be the first to propose a community need that addresses local challenges
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {needs.map((need) => (
            <div key={need.id} className="card p-6 hover:shadow-md transition-shadow">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-foreground">{need.title}</h4>
                    <span className={`px-2 py-1 text-xs rounded-full border ${urgencyColors[need.urgency_level]}`}>
                      {need.urgency_level}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded ${statusColors[need.status]}`}>
                      {need.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{need.description}</p>
                  
                  {/* Core Values */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {need.core_values.map((value) => (
                      <span key={value} className={`badge-${value.replace('_', '-')}`}>
                        {coreValueNames[value as keyof typeof coreValueNames]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Funding Info */}
                <div className="text-right min-w-[120px]">
                  <div className="text-lg font-bold text-foreground">
                    {new Intl.NumberFormat('en-US', { 
                      style: 'currency', 
                      currency: need.currency,
                      minimumFractionDigits: 0 
                    }).format(need.funding_goal)}
                  </div>
                  <div className="text-xs text-muted-foreground">funding goal</div>
                  {need.deadline && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Due: {new Date(need.deadline).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>

              {/* Funding Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-foreground">
                      {new Intl.NumberFormat('en-US', { 
                        style: 'currency', 
                        currency: need.currency,
                        minimumFractionDigits: 0 
                      }).format(need.current_funding)} raised
                    </span>
                  <span className="font-medium text-foreground">{need.funding_percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(need.funding_percentage, 100)}%` }}
                  />
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div>
                  Created by {need.created_by_name} • {new Date(need.created_at).toLocaleDateString()}
                  {need.location_specific && ` • ${need.location_specific}`}
                </div>
                <div className="flex gap-2">
                  {canValidateNeeds && need.status === 'proposed' && (
                    <button className="text-green-600 hover:text-green-800">Validate</button>
                  )}
                  <button 
                    className="text-teal-600 hover:text-teal-800"
                    onClick={() => setSponsorshipModal(need)}
                  >
                    Sponsor
                  </button>
                  <button 
                    className="text-gray-600 hover:text-gray-800"
                    onClick={() => setExpandedNeed(expandedNeed === need.id ? null : need.id)}
                  >
                    {expandedNeed === need.id ? 'Hide' : 'View'} Sponsorships
                  </button>
                </div>
              </div>

              {/* Sponsorship Details */}
              {expandedNeed === need.id && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <SponsorshipManagementPanel 
                    needId={need.id}
                    communityId={communityId}
                    canManage={canValidateNeeds}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <CreateNeedModal 
        open={open} 
        onClose={() => { setOpen(false); loadNeeds() }} 
        communityId={communityId} 
      />

      <SponsorshipModal 
        open={!!sponsorshipModal} 
        onClose={() => { setSponsorshipModal(null); loadNeeds() }} 
        need={sponsorshipModal}
        communityId={communityId} 
      />
    </div>
  )
}
