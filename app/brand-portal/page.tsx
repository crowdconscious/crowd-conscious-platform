'use client'

import React from 'react'
import { createClient } from '@/lib/supabase/client';
import { useSettings } from '@/contexts/SettingsContext';
import Sidebar from '@/components/shared/Sidebar'
import Header from '@/components/shared/Header'

type CommunityNeed = {
  id: string
  title: string
  description: string
  funding_goal: number
  current_funding: number
  currency: string
  core_values: string[]
  status: string
  urgency_level: string
  deadline: string | null
  location_specific: string | null
  created_at: string
  funding_percentage: number
  created_by_name: string
  community: {
    id: string
    name: string
    description: string
    member_count: number
  }
}

const coreValueNames = {
  clean_air: 'Clean Air',
  clean_water: 'Clean Water', 
  safe_cities: 'Safe Cities',
  zero_waste: 'Zero Waste',
  fair_trade: 'Fair Trade'
}

const urgencyColors = {
  low: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200'
}

export default function BrandPortalPage() {
  const [needs, setNeeds] = React.useState<CommunityNeed[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [filterCoreValue, setFilterCoreValue] = React.useState<string>('')
  const [filterUrgency, setFilterUrgency] = React.useState<string>('')
  const [sortBy, setSortBy] = React.useState<'newest' | 'urgent' | 'funding'>('newest')

  const supabase = React.useMemo(() => createClient(), [])

  async function loadCommunityNeeds() {
    setLoading(true)
    setError(null)
    try {
      // Fetch all community needs with community info via API aggregation
      const { data: needsData, error: needsError } = await supabase
        .from('community_needs')
        .select(`
          id, title, description, funding_goal, current_funding, currency,
          core_values, status, urgency_level, deadline, location_specific, created_at, created_by,
          communities!inner(id, name, description)
        `)
        .in('status', ['proposed', 'validated', 'active']) // Show all needs for brand discovery
        .order('created_at', { ascending: false })

      if (needsError) throw needsError

      // Format the data and calculate funding percentage
      const formattedNeeds = (needsData || []).map(need => ({
        id: need.id,
        title: need.title,
        description: need.description,
        funding_goal: need.funding_goal,
        current_funding: need.current_funding,
        currency: need.currency,
        core_values: need.core_values,
        status: need.status,
        urgency_level: need.urgency_level,
        deadline: need.deadline,
        location_specific: need.location_specific,
        created_at: need.created_at,
        funding_percentage: need.funding_goal > 0 ? Math.round((need.current_funding / need.funding_goal) * 100) : 0,
        created_by_name: 'Community Member', // Simplified for now
        community: {
          id: (need.communities as any).id,
          name: (need.communities as any).name,
          description: (need.communities as any).description,
          member_count: 0 // We can fetch this separately if needed
        }
      }))

      setNeeds(formattedNeeds)
    } catch (e: any) {
      setError(e?.message || 'Failed to load community needs')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    loadCommunityNeeds()
  }, [])

  // Filter and sort needs
  const filteredNeeds = needs
    .filter(need => {
      if (filterCoreValue && !need.core_values.includes(filterCoreValue)) return false
      if (filterUrgency && need.urgency_level !== filterUrgency) return false
      return true
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'urgent':
          const urgencyOrder = { critical: 4, high: 3, medium: 2, low: 1 }
          return (urgencyOrder[b.urgency_level as keyof typeof urgencyOrder] || 0) - 
                 (urgencyOrder[a.urgency_level as keyof typeof urgencyOrder] || 0)
        case 'funding':
          return a.funding_percentage - b.funding_percentage // Show least funded first
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Brand Portal Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Brand Portal
            </h1>
            <p className="text-muted-foreground">
              Discover community needs and create positive impact through strategic sponsorships
            </p>
          </div>

          {/* Filters & Controls */}
          <div className="card mb-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Core Value
                </label>
                <select 
                  className="input"
                  value={filterCoreValue}
                  onChange={(e) => setFilterCoreValue(e.target.value)}
                >
                  <option value="">All Values</option>
                  <option value="clean_air">Clean Air</option>
                  <option value="clean_water">Clean Water</option>
                  <option value="safe_cities">Safe Cities</option>
                  <option value="zero_waste">Zero Waste</option>
                  <option value="fair_trade">Fair Trade</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Urgency
                </label>
                <select 
                  className="input"
                  value={filterUrgency}
                  onChange={(e) => setFilterUrgency(e.target.value)}
                >
                  <option value="">All Levels</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Sort By
                </label>
                <select 
                  className="input"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                >
                  <option value="newest">Newest First</option>
                  <option value="urgent">Most Urgent</option>
                  <option value="funding">Needs Funding</option>
                </select>
              </div>

              <div className="ml-auto">
                <div className="text-sm text-foreground">
                  {filteredNeeds.length} sponsorship opportunities
                </div>
              </div>
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="card p-4 mb-6 text-red-600 bg-red-50 border-red-200">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="text-center py-12">
              <div className="text-foreground">Loading sponsorship opportunities...</div>
            </div>
          ) : filteredNeeds.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-foreground mb-4">No sponsorship opportunities found</div>
              <p className="text-sm text-muted-foreground">
                Try adjusting your filters or check back later for new community needs
              </p>
            </div>
          ) : (
            /* Needs Grid */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredNeeds.map((need) => (
                <div key={need.id} className="card hover:shadow-lg transition-shadow">
                  {/* Need Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-foreground">{need.title}</h3>
                        <span className={`px-2 py-1 text-xs rounded border ${urgencyColors[need.urgency_level as keyof typeof urgencyColors]}`}>
                          {need.urgency_level}
                        </span>
                      </div>
                      <div className="text-sm text-medium-contrast mb-2">
                        by <strong className="text-high-contrast">{need.community.name}</strong>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-high-contrast">
                        {new Intl.NumberFormat('en-US', { 
                          style: 'currency', 
                          currency: need.currency,
                          minimumFractionDigits: 0 
                        }).format(need.funding_goal)}
                      </div>
                      <div className="text-xs text-medium-contrast">goal</div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-medium-contrast mb-4 line-clamp-2">
                    {need.description}
                  </p>

                  {/* Core Values */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {need.core_values.map((value) => (
                      <span key={value} className={`badge-${value.replace('_', '-')}`}>
                        {coreValueNames[value as keyof typeof coreValueNames]}
                      </span>
                    ))}
                  </div>

                  {/* Funding Progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-medium-contrast">
                        {new Intl.NumberFormat('en-US', { 
                          style: 'currency', 
                          currency: need.currency,
                          minimumFractionDigits: 0 
                        }).format(need.current_funding)} raised
                      </span>
                      <span className="font-medium text-high-contrast">{need.funding_percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(need.funding_percentage, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="text-xs text-medium-contrast">
                      {new Date(need.created_at).toLocaleDateString()}
                      {need.deadline && ` • Due ${new Date(need.deadline).toLocaleDateString()}`}
                      {need.location_specific && ` • ${need.location_specific}`}
                    </div>
                    <button 
                      className="btn btn-primary px-6 py-3 text-base font-semibold min-h-[48px] min-w-[140px]"
                      onClick={() => {
                        // For now, redirect to the community page
                        window.location.href = `/communities/${need.community.id}?tab=needs`
                      }}
                    >
                      💰 Sponsor Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
