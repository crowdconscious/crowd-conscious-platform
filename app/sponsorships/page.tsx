import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SponsorshipsClient from '@/components/shared/sponsorships/SponsorshipsClient'
import NavigationHeader from '@/components/shared/NavigationHeader'

export default async function SponsorshipsPage() {
  const supabase = await createClient()

  // Check if user is authenticated
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Check if user is a brand
  const userType = user?.user_metadata?.user_type || 'individual'
  if (userType !== 'brand') {
    redirect('/dashboard')
  }

  // Mock sponsorship opportunities (community actions needing funding)
  const sponsorshipOpportunities = [
    {
      id: '1',
      action_id: 'action-1',
      action_title: 'Community Beach Cleanup',
      action_description: 'Monthly beach cleanup to protect marine life and keep our coastline beautiful.',
      action_type: 'event',
      community_id: 'comm-1',
      community_name: 'Ocean Guardians',
      location: 'Santa Monica Beach, CA',
      funding_needed: 2500,
      funding_raised: 800,
      participants_expected: 50,
      core_values: ['clean_water', 'zero_waste'],
      sponsorship_levels: [
        { name: 'Bronze', amount: 500, benefits: ['Logo on event materials', 'Social media mention'] },
        { name: 'Silver', amount: 1000, benefits: ['Logo on event materials', 'Social media mention', 'Booth space'] },
        { name: 'Gold', amount: 2000, benefits: ['Title sponsor', 'Speaking opportunity', 'Premium booth', 'PR package'] }
      ],
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '2',
      action_id: 'action-2',
      action_title: '30-Day Zero Waste Challenge',
      action_description: 'Community-wide challenge to reduce waste to zero for 30 days with tracking and rewards.',
      action_type: 'challenge',
      community_id: 'comm-2',
      community_name: 'Eco Warriors',
      location: 'San Francisco Bay Area',
      funding_needed: 5000,
      funding_raised: 1200,
      participants_expected: 200,
      core_values: ['zero_waste', 'clean_air'],
      sponsorship_levels: [
        { name: 'Supporter', amount: 1000, benefits: ['App branding', 'Participant emails'] },
        { name: 'Champion', amount: 2500, benefits: ['App branding', 'Participant emails', 'Winner ceremony'] },
        { name: 'Title Sponsor', amount: 5000, benefits: ['Full branding', 'Custom rewards', 'Data insights', 'Case study'] }
      ],
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '3',
      action_id: 'action-3',
      action_title: 'Safe Cycling Infrastructure Campaign',
      action_description: 'Advocacy campaign for bike lanes and safer cycling infrastructure in downtown area.',
      action_type: 'campaign',
      community_id: 'comm-3',
      community_name: 'Safe Streets Coalition',
      location: 'Downtown Portland, OR',
      funding_needed: 3500,
      funding_raised: 500,
      participants_expected: 150,
      core_values: ['safe_cities', 'clean_air'],
      sponsorship_levels: [
        { name: 'Advocate', amount: 750, benefits: ['Website listing', 'Campaign materials'] },
        { name: 'Supporter', amount: 1500, benefits: ['Website listing', 'Campaign materials', 'Press releases'] },
        { name: 'Champion', amount: 3000, benefits: ['Full partnership', 'Co-branded materials', 'Speaking opportunities'] }
      ],
      deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ]

  // Mock existing sponsorships for this brand
  const existingSponsorships = [
    {
      id: 'sp-1',
      action_title: 'Community Garden Project',
      community_name: 'Green Neighbors',
      amount: 1500,
      level: 'Gold',
      status: 'active',
      certification_status: 'approved',
      sponsored_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      impact_metrics: {
        participants: 45,
        trees_planted: 120,
        co2_saved: '2.5 tons'
      }
    },
    {
      id: 'sp-2', 
      action_title: 'River Cleanup Initiative',
      community_name: 'Water Protectors',
      amount: 800,
      level: 'Silver',
      status: 'completed',
      certification_status: 'pending',
      sponsored_date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      impact_metrics: {
        participants: 32,
        waste_collected: '450 lbs',
        river_miles_cleaned: 5
      }
    }
  ]

  return (
    <div className="min-h-screen bg-gray-950">
      <NavigationHeader user={user} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Brand Sponsorships
          </h1>
          <p className="text-gray-400 text-lg max-w-3xl">
            Sponsor community actions to build brand trust, demonstrate values, and become a certified conscious brand. 
            All sponsorships include transparent impact reporting and community validation.
          </p>
        </div>

        <SponsorshipsClient
          opportunities={sponsorshipOpportunities}
          existingSponsorships={existingSponsorships}
          user={user}
        />
      </div>
    </div>
  )
}
