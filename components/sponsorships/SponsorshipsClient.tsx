'use client'

import { useState } from 'react'
import { User } from '@supabase/supabase-js'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Search, Filter, TrendingUp, Award } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import SponsorshipOpportunityCard from './SponsorshipOpportunityCard'
import ExistingSponsorshipCard from './ExistingSponsorshipCard'

interface SponsorshipOpportunity {
  id: string
  action_id: string
  action_title: string
  action_description: string
  action_type: string
  community_id: string
  community_name: string
  location: string
  funding_needed: number
  funding_raised: number
  participants_expected: number
  core_values: string[]
  sponsorship_levels: Array<{
    name: string
    amount: number
    benefits: string[]
  }>
  deadline: string
  created_at: string
}

interface ExistingSponsorship {
  id: string
  action_title: string
  community_name: string
  amount: number
  level: string
  status: string
  certification_status: string
  sponsored_date: string
  impact_metrics: Record<string, any>
}

interface SponsorshipsClientProps {
  opportunities: SponsorshipOpportunity[]
  existingSponsorships: ExistingSponsorship[]
  user: User
}

export default function SponsorshipsClient({ 
  opportunities, 
  existingSponsorships, 
  user 
}: SponsorshipsClientProps) {
  const [activeTab, setActiveTab] = useState<'opportunities' | 'my-sponsorships'>('opportunities')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterByValue, setFilterByValue] = useState<string>('')

  const filteredOpportunities = opportunities.filter(opp => {
    const matchesSearch = opp.action_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         opp.community_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         opp.location.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = !filterByValue || opp.core_values.includes(filterByValue)
    
    return matchesSearch && matchesFilter
  })

  const getTotalImpact = () => {
    const totalSponsored = existingSponsorships.reduce((sum, sp) => sum + sp.amount, 0)
    const activeCount = existingSponsorships.filter(sp => sp.status === 'active').length
    const certificationCount = existingSponsorships.filter(sp => sp.certification_status === 'approved').length
    
    return { totalSponsored, activeCount, certificationCount }
  }

  const impact = getTotalImpact()

  return (
    <div className="space-y-6">
      {/* Impact Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-effect border border-white/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-600/20 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Total Sponsored</h3>
          </div>
          <p className="text-3xl font-bold text-green-400">${impact.totalSponsored.toLocaleString()}</p>
          <p className="text-sm text-gray-400">Across {existingSponsorships.length} actions</p>
        </div>

        <div className="glass-effect border border-white/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-600/20 rounded-lg">
              <Award className="h-5 w-5 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Active Sponsorships</h3>
          </div>
          <p className="text-3xl font-bold text-blue-400">{impact.activeCount}</p>
          <p className="text-sm text-gray-400">Currently supporting communities</p>
        </div>

        <div className="glass-effect border border-white/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-600/20 rounded-lg">
              <Award className="h-5 w-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Certifications</h3>
          </div>
          <p className="text-3xl font-bold text-purple-400">{impact.certificationCount}</p>
          <p className="text-sm text-gray-400">Conscious business certifications</p>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-gray-800 border border-gray-700">
          <TabsTrigger value="opportunities" className="data-[state=active]:bg-gray-700 text-gray-300 data-[state=active]:text-white">
            Sponsorship Opportunities ({opportunities.length})
          </TabsTrigger>
          <TabsTrigger value="my-sponsorships" className="data-[state=active]:bg-gray-700 text-gray-300 data-[state=active]:text-white">
            My Sponsorships ({existingSponsorships.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="opportunities" className="mt-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search opportunities by title, community, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterByValue}
                onChange={(e) => setFilterByValue(e.target.value)}
                className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white text-sm"
              >
                <option value="">All Values</option>
                <option value="clean_air">Clean Air</option>
                <option value="clean_water">Clean Water</option>
                <option value="safe_cities">Safe Cities</option>
                <option value="zero_waste">Zero Waste</option>
                <option value="fair_trade">Fair Trade</option>
              </select>
              <Button variant="outline" className="border-gray-700 text-gray-300">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>

          {/* Opportunities Grid */}
          {filteredOpportunities.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredOpportunities.map((opportunity) => (
                <SponsorshipOpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  user={user}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mx-auto max-w-md">
                <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                  <Search className="h-12 w-12" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">No opportunities found</h3>
                <p className="text-gray-400 mb-6">
                  Try adjusting your search or filters to find sponsorship opportunities.
                </p>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="my-sponsorships" className="mt-6">
          {/* Sponsorships Grid */}
          {existingSponsorships.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {existingSponsorships.map((sponsorship) => (
                <ExistingSponsorshipCard
                  key={sponsorship.id}
                  sponsorship={sponsorship}
                  user={user}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mx-auto max-w-md">
                <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                  <Award className="h-12 w-12" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">No sponsorships yet</h3>
                <p className="text-gray-400 mb-6">
                  Start sponsoring community actions to build your conscious business profile and make positive impact.
                </p>
                <Button 
                  onClick={() => setActiveTab('opportunities')}
                  className="bg-teal-600 hover:bg-teal-700"
                >
                  Browse Opportunities
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
