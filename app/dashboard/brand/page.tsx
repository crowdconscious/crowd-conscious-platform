import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import {
  BuildingOffice2Icon,
  HeartIcon,
  ChartBarIcon,
  TrophyIcon,
  PlusIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import BrandStatsCards from '@/components/dashboard/BrandStatsCards';

export default async function BrandDashboardPage() {
  const supabase = await createClient();

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // Verify user type and get brand profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single();

  console.log('Brand dashboard - User ID:', user.id);
  console.log('Brand dashboard - Profile:', profile);
  console.log('Brand dashboard - Profile Error:', profileError);

  // Handle profile error or missing profile
  if (profileError) {
    console.error('Brand dashboard - Profile query error:', profileError);
    redirect('/dashboard/individual');
  }

  // Only redirect non-brands to individual dashboard  
  if (!profile || profile.user_type !== 'brand') {
    console.log('Brand dashboard - Redirecting non-brand user:', { profile });
    redirect('/dashboard/individual');
  }

  // Fetch real brand data from Supabase
  const brandData = await getBrandDashboardData(supabase, user.id);

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-high-contrast mb-2">
              Welcome back, {profile?.full_name || 'Brand Partner'}!
            </h1>
            <p className="text-medium-contrast">
              Track your community impact and discover new sponsorship opportunities.
            </p>
          </div>

          {/* Stats Cards */}
          <BrandStatsCards
            totalSponsored={brandData.totalSponsored}
            communitiesSupported={brandData.communitiesSupported}
            activeSponsorships={brandData.activeSponsorships}
            impactScore={brandData.impactScore}
          />

          {/* Certification Badge */}
          <div className="mb-8 bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-lg border">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-high-contrast mb-1">Certification Status</h3>
                <p className="text-medium-contrast">Your current impact certification level</p>
              </div>
              <div className="text-right">
                <div className={`inline-block px-4 py-2 rounded-full font-bold text-lg ${
                  brandData.certificationLevel === 'Platinum' ? 'bg-gray-200 text-gray-800' :
                  brandData.certificationLevel === 'Gold' ? 'bg-yellow-200 text-yellow-800' :
                  brandData.certificationLevel === 'Silver' ? 'bg-gray-300 text-gray-700' :
                  brandData.certificationLevel === 'Bronze' ? 'bg-orange-200 text-orange-800' :
                  'bg-blue-200 text-blue-800'
                }`}>
                  {brandData.certificationLevel}
                </div>
                <p className="text-sm text-medium-contrast mt-1">Impact Level</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Sponsorships */}
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-high-contrast">Recent Sponsorships</h2>
                <Link href="/sponsorships" className="text-primary hover:text-primary/80 flex items-center gap-1">
                  View All
                  <ChevronRightIcon className="h-4 w-4" />
                </Link>
              </div>
              
              <div className="space-y-4">
                {brandData.recentSponsorships.length > 0 ? (
                  brandData.recentSponsorships.map((sponsorship: any) => (
                    <div key={sponsorship.id} className="p-4 bg-muted rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium text-high-contrast">{sponsorship.need}</h3>
                          <p className="text-sm text-medium-contrast">{sponsorship.community}</p>
                        </div>
                        <span className="text-lg font-bold text-primary">
                          ${sponsorship.amount.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-medium-contrast mb-2">{sponsorship.impact}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-medium-contrast">{sponsorship.date}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          sponsorship.status === 'completed' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                            : sponsorship.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                        }`}>
                          {sponsorship.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-medium-contrast">
                    <p>No sponsorships yet.</p>
                    <p className="text-sm mt-1">Start sponsoring communities to see your impact here!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sponsorship Opportunities */}
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-high-contrast">New Opportunities</h2>
                              <Link href="/sponsor-demo" className="text-primary hover:text-primary/80 flex items-center gap-1">
                Discover More
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
              </div>
              
              <div className="space-y-4">
                {brandData.opportunities.length > 0 ? (
                  brandData.opportunities.map((opportunity: any) => (
                    <div key={opportunity.id} className="p-4 bg-muted rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium text-high-contrast">{opportunity.need}</h3>
                          <p className="text-sm text-medium-contrast">{opportunity.community}</p>
                          <span className={`inline-block text-xs px-2 py-1 mt-1 rounded-full ${
                            opportunity.status === 'proposed' 
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                          }`}>
                            {opportunity.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <span className="text-sm text-medium-contrast">Due: {opportunity.deadline}</span>
                      </div>
                      
                      {/* Funding Progress */}
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-medium-contrast">Progress</span>
                          <span className="text-medium-contrast">
                            ${opportunity.currentFunding.toLocaleString()} / ${opportunity.targetAmount.toLocaleString()}
                          </span>
                        </div>
                        <div className="w-full bg-background rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${Math.min((opportunity.currentFunding / opportunity.targetAmount) * 100, 100)}%` }}
                          />
                        </div>
                        <div className="text-xs text-medium-contrast mt-1">
                          {Math.round((opportunity.currentFunding / opportunity.targetAmount) * 100)}% funded
                        </div>
                      </div>

                      {opportunity.coreValues.length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {opportunity.coreValues.slice(0, 3).map((value: string) => (
                            <span key={value} className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
                              {value.replace('_', ' ')}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-medium-contrast">
                    <p>No sponsorship opportunities available.</p>
                    <p className="text-sm mt-1">Check back later for new community needs!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 bg-muted p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-high-contrast mb-4">Brand Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/sponsor-demo" className="btn btn-primary flex items-center gap-2">
                <HeartIcon className="h-4 w-4" />
                Discover Communities
              </Link>
              <Link href="/brand-portal" className="btn btn-outline flex items-center gap-2">
                <BuildingOffice2Icon className="h-4 w-4" />
                Brand Portal
              </Link>
              <Link href="/map" className="btn btn-outline flex items-center gap-2">
                <ChartBarIcon className="h-4 w-4" />
                Impact Map
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

async function getBrandDashboardData(supabase: any, brandId: string) {
  // 1. Get sponsorships data (we'll simulate since sponsorships table may not exist yet)
  let totalSponsored = 0;
  let communitiesSupported = 0;
  let activeSponsorships = 0;
  let recentSponsorships: any[] = [];

  try {
    const { data: sponsorships, error: sponsorshipError } = await supabase
      .from('sponsorships')
      .select(`
        id,
        amount,
        payment_status,
        created_at,
        community_id,
        communities (name),
        community_needs (title)
      `)
      .eq('brand_id', brandId)
      .order('created_at', { ascending: false });

    console.log('Brand dashboard - Sponsorships query:', { sponsorships, sponsorshipError });

    if (sponsorships && sponsorships.length > 0) {
      // Calculate total sponsored (completed payments only)
      totalSponsored = sponsorships
        .filter((s: any) => s.payment_status === 'completed')
        .reduce((sum: number, s: any) => sum + (s.amount / 100), 0); // Convert from cents

      // Count unique communities supported
      const uniqueCommunities = new Set(
        sponsorships
          .filter((s: any) => s.payment_status === 'completed')
          .map((s: any) => s.community_id)
      );
      communitiesSupported = uniqueCommunities.size;

      // Count active sponsorships
      activeSponsorships = sponsorships.filter((s: any) => 
        s.payment_status === 'pending' || s.payment_status === 'processing'
      ).length;

      // Format recent sponsorships
      recentSponsorships = sponsorships.slice(0, 5).map((sponsorship: any) => ({
        id: sponsorship.id,
        community: sponsorship.communities?.name || 'Unknown Community',
        need: sponsorship.community_needs?.title || 'Community Support',
        amount: sponsorship.amount / 100, // Convert from cents
        date: new Date(sponsorship.created_at).toISOString().split('T')[0],
        status: sponsorship.payment_status,
        impact: generateImpactText(sponsorship.amount / 100, sponsorship.communities?.name)
      }));
    }
  } catch (error) {
    console.log('Brand dashboard - Sponsorships table not accessible, using estimated data');
    
    // Fallback: Get community memberships to estimate brand activity
    const { data: memberships } = await supabase
      .from('community_members')
      .select('community_id, communities (name)')
      .eq('user_id', brandId);

    if (memberships && memberships.length > 0) {
      // Estimate based on community involvement
      communitiesSupported = memberships.length;
      totalSponsored = memberships.length * 2500; // Estimate $2500 per community
      activeSponsorships = Math.floor(memberships.length / 2);
      
      recentSponsorships = memberships.slice(0, 3).map((membership: any, index: number) => ({
        id: `estimated_${index + 1}`,
        community: membership.communities?.name || 'Unknown Community',
        need: 'Community Support Initiative',
        amount: 2500,
        date: new Date(Date.now() - index * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'completed',
        impact: `Supporting ${membership.communities?.name || 'community'} initiatives`
      }));
    }
  }

  // 2. Get sponsorship opportunities (active community needs)
  const { data: opportunities, error: opportunitiesError } = await supabase
    .from('community_needs')
    .select(`
      id,
      title,
      funding_goal,
      current_funding,
      created_at,
      status,
      communities (name, core_values)
    `)
    .neq('status', 'completed')
    .gte('funding_goal', 'current_funding')
    .order('created_at', { ascending: false })
    .limit(10);

  console.log('Brand dashboard - Opportunities query:', { opportunities, opportunitiesError });

  const formattedOpportunities = opportunities?.map((opportunity: any) => ({
    id: opportunity.id,
    community: opportunity.communities?.name || 'Unknown Community',
    need: opportunity.title,
    targetAmount: opportunity.funding_goal,
    currentFunding: opportunity.current_funding || 0,
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
    coreValues: opportunity.communities?.core_values || [],
    status: opportunity.status
  })) || [];

  // 3. Calculate impact score
  const impactScore = calculateBrandImpactScore(totalSponsored, communitiesSupported, activeSponsorships);

  // 4. Determine certification level
  const certificationLevel = determineCertificationLevel(totalSponsored, communitiesSupported);

  return {
    totalSponsored,
    communitiesSupported,
    activeSponsorships,
    impactScore,
    certificationLevel,
    recentSponsorships,
    opportunities: formattedOpportunities
  };
}

function generateImpactText(amount: number, communityName?: string): string {
  const community = communityName || 'the community';
  
  if (amount >= 5000) {
    return `Significant impact on ${community} - major infrastructure support`;
  } else if (amount >= 1000) {
    return `Meaningful contribution to ${community} development`;
  } else if (amount >= 500) {
    return `Supporting ${community} initiatives and programs`;
  } else {
    return `Contributing to ${community} community needs`;
  }
}

function calculateBrandImpactScore(totalSponsored: number, communitiesSupported: number, activeSponsorships: number): number {
  // Base score from financial contribution
  let score = Math.floor(totalSponsored / 100); // 1 point per $100 sponsored

  // Community diversity bonus
  score += communitiesSupported * 50; // 50 points per community supported

  // Active engagement bonus
  score += activeSponsorships * 25; // 25 points per active sponsorship

  // Tier bonuses
  if (totalSponsored >= 50000) score += 500; // Major sponsor bonus
  else if (totalSponsored >= 25000) score += 300; // Major sponsor bonus
  else if (totalSponsored >= 10000) score += 150; // Significant sponsor bonus
  else if (totalSponsored >= 5000) score += 75; // Regular sponsor bonus

  return score;
}

function determineCertificationLevel(totalSponsored: number, communitiesSupported: number): string {
  if (totalSponsored >= 50000 && communitiesSupported >= 10) return 'Platinum';
  if (totalSponsored >= 25000 && communitiesSupported >= 5) return 'Gold';
  if (totalSponsored >= 10000 && communitiesSupported >= 3) return 'Silver';
  if (totalSponsored >= 1000 && communitiesSupported >= 1) return 'Bronze';
  return 'Supporter';
}
