import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import RealtimeDashboardStats from '@/components/dashboard/RealtimeDashboardStats';
import RealtimeCommunityList from '@/components/dashboard/RealtimeCommunityList';
import {
  UsersIcon,
  HeartIcon,
  MapPinIcon,
  TrophyIcon,
  PlusIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

interface Community {
  id: string;
  name: string;
  memberCount: number;
  coreValues: string[];
  lastActivity: string;
  role: string;
}

interface Action {
  id: string;
  title: string;
  community: string;
  type: string;
  date: string;
  status: string;
}

export default async function IndividualDashboardPage() {
  const supabase = await createClient();

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // Verify user type
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single();

  console.log('Individual dashboard - User ID:', user.id);
  console.log('Individual dashboard - Profile:', profile);

  // Only redirect brands, allow admins to use individual dashboard if needed
  if (profile?.user_type === 'brand') {
    redirect('/dashboard/brand');
  }

  // Remove admin redirect to prevent circular redirects
  // Admins can use the individual dashboard as a fallback

  // Fetch real data from Supabase
  const dashboardData = await getDashboardData(supabase, user.id);

async function getDashboardData(supabase: any, userId: string) {
  // 1. Get communities joined
  const { data: memberships, error: membershipError } = await supabase
    .from('community_members')
    .select(`
      community_id,
      role,
      joined_at,
      communities (
        name,
        member_count,
        core_values,
        created_at
      )
    `)
    .eq('user_id', userId)
    .order('joined_at', { ascending: false });

  console.log('Individual dashboard - Memberships query:', { memberships, membershipError });

  const communityCount = memberships?.length || 0;

  // 2. Calculate impact points based on real activity
  let impactPoints = 0;
  let founderRoles = 0;
  let adminRoles = 0;
  let moderatorRoles = 0;

  if (memberships && memberships.length > 0) {
    // Base points for community membership
    impactPoints += communityCount * 50;

    // Role bonuses
    memberships.forEach((membership: any) => {
      switch (membership.role) {
        case 'founder':
          founderRoles++;
          impactPoints += 100;
          break;
        case 'admin':
          adminRoles++;
          impactPoints += 50;
          break;
        case 'moderator':
          moderatorRoles++;
          impactPoints += 25;
          break;
      }
    });
  }

  // 3. Get community needs created by user (additional points)
  const { data: needsCreated, error: needsError } = await supabase
    .from('community_needs')
    .select('id, title, status, created_at')
    .eq('created_by', userId)
    .order('created_at', { ascending: false });

  console.log('Individual dashboard - Needs created:', { needsCreated, needsError });

  if (needsCreated && needsCreated.length > 0) {
    // +75 points per community need created
    impactPoints += needsCreated.length * 75;
  }

  // 4. Estimate actions participated (we'll improve this later)
  const actionsParticipated = communityCount * 2; // Estimated 2 actions per community
  impactPoints += actionsParticipated * 25;

  // 5. Estimate sponsorships given (we'll add real sponsorship tracking later)
  const sponsorshipsGiven = Math.floor(communityCount / 2);
  if (sponsorshipsGiven > 0) {
    impactPoints += sponsorshipsGiven * 100;
  }

  // 6. Format recent communities data
  const recentCommunities = memberships?.slice(0, 3).map((membership: any) => {
    const community = membership.communities;
    return {
      id: membership.community_id,
      name: community?.name || 'Unknown Community',
      memberCount: community?.member_count || 0,
      coreValues: community?.core_values || [],
        lastActivity: formatTimeSince(community?.created_at || membership.joined_at),
      role: membership.role
    };
  }) || [];

  // 7. Get recent community needs as "recent actions"
  const { data: recentNeeds, error: recentNeedsError } = await supabase
    .from('community_needs')
    .select(`
      id,
      title,
      status,
      created_at,
      communities (name)
    `)
    .in('community_id', memberships?.map((m: any) => m.community_id) || [])
    .order('created_at', { ascending: false })
    .limit(5);

  console.log('Individual dashboard - Recent needs:', { recentNeeds, recentNeedsError });

  const recentActions = recentNeeds?.map((need: any) => ({
    id: need.id,
    title: need.title,
    community: need.communities?.name || 'Unknown Community',
    type: 'community_need',
    date: new Date(need.created_at).toISOString().split('T')[0],
    status: need.status
  })) || [];

  // Add weekly activity bonus if user has recent activity
  const hasRecentActivity = recentActions.some((action: Action) => {
    const actionDate = new Date(action.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return actionDate > weekAgo;
  });

  if (hasRecentActivity) {
    impactPoints = Math.floor(impactPoints * 1.1); // 10% bonus for weekly activity
  }

  return {
    communityCount,
    impactPoints,
    actionsParticipated,
    sponsorshipsGiven,
    recentCommunities,
    recentActions,
    breakdown: {
      founderRoles,
      adminRoles,
      moderatorRoles,
      needsCreated: needsCreated?.length || 0,
      hasRecentActivity
    }
  };
}

function formatTimeSince(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

  if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  if (diffInDays === 1) return '1 day ago';
  return `${diffInDays} days ago`;
}

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-high-contrast mb-2">
              Welcome back, {profile?.full_name || 'Community Member'}!
            </h1>
            <p className="text-medium-contrast">
              Here's what's happening in your communities and impact initiatives.
            </p>
          </div>

          {/* Real-time Stats Cards */}
          <RealtimeDashboardStats 
            userId={user.id} 
            initialData={{
              communityCount: dashboardData.communityCount,
              impactPoints: dashboardData.impactPoints,
              actionsParticipated: dashboardData.actionsParticipated,
              sponsorshipsGiven: dashboardData.sponsorshipsGiven
            }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Real-time My Communities */}
            <RealtimeCommunityList 
              userId={user.id}
              initialCommunities={dashboardData.recentCommunities}
            />

            {/* Recent Actions */}
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-high-contrast">Recent Actions</h2>
                <Link href="/actions" className="text-primary hover:text-primary/80 flex items-center gap-1">
                  View All
                  <ChevronRightIcon className="h-4 w-4" />
                </Link>
              </div>
              
              <div className="space-y-4">
                {dashboardData.recentActions.length > 0 ? (
                  dashboardData.recentActions.map((action: Action) => (
                    <div key={action.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <h3 className="font-medium text-high-contrast">{action.title}</h3>
                        <p className="text-sm text-medium-contrast">{action.community} • {action.date}</p>
                        <span className={`inline-block text-xs px-2 py-1 rounded-full mt-1 ${
                          action.status === 'completed' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                            : action.status === 'proposed'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                        }`}>
                          {action.status.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className="inline-block text-xs px-2 py-1 ml-2 bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300 rounded-full">
                          COMMUNITY NEED
                        </span>
                      </div>
                      <ChevronRightIcon className="h-5 w-5 text-medium-contrast" />
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-medium-contrast">
                    <p>No recent activities in your communities.</p>
                    <p className="text-sm mt-1">Join communities and create needs to see activity here!</p>
                  </div>
                )}
              </div>
              
              <Link href="/actions/create" className="mt-4 flex items-center gap-2 text-primary hover:text-primary/80">
                <PlusIcon className="h-4 w-4" />
                Propose New Action
              </Link>
            </div>
          </div>

          {/* Impact Points Breakdown */}
          <div className="mt-8 bg-card p-6 rounded-lg border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-high-contrast">Impact Points Breakdown</h2>
              <Link href="/impact" className="text-primary hover:text-primary/80 flex items-center gap-1">
                View Detailed Impact
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-high-contrast mb-3">Your Contributions</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Communities Joined ({dashboardData.communityCount})</span>
                    <span className="text-high-contrast">+{dashboardData.communityCount * 50} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Actions Participated ({dashboardData.actionsParticipated})</span>
                    <span className="text-high-contrast">+{dashboardData.actionsParticipated * 25} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Community Needs Created ({dashboardData.breakdown.needsCreated})</span>
                    <span className="text-high-contrast">+{dashboardData.breakdown.needsCreated * 75} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Sponsorships Given ({dashboardData.sponsorshipsGiven})</span>
                    <span className="text-high-contrast">+{dashboardData.sponsorshipsGiven * 100} pts</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-medium text-high-contrast mb-3">Leadership & Bonuses</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Founder Roles ({dashboardData.breakdown.founderRoles})</span>
                    <span className="text-high-contrast">+{dashboardData.breakdown.founderRoles * 100} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Admin Roles ({dashboardData.breakdown.adminRoles})</span>
                    <span className="text-high-contrast">+{dashboardData.breakdown.adminRoles * 50} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Moderator Roles ({dashboardData.breakdown.moderatorRoles})</span>
                    <span className="text-high-contrast">+{dashboardData.breakdown.moderatorRoles * 25} pts</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-medium-contrast">Weekly Activity Bonus</span>
                    <span className={`${dashboardData.breakdown.hasRecentActivity ? 'text-green-600' : 'text-medium-contrast'}`}>
                      {dashboardData.breakdown.hasRecentActivity ? '+10%' : 'None'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-high-contrast">Total Impact Points</span>
                <span className="text-2xl font-bold text-primary">{dashboardData.impactPoints}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 bg-muted p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-high-contrast mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link href="/communities" className="btn btn-outline flex items-center gap-2">
                <UsersIcon className="h-4 w-4" />
                Explore Communities
              </Link>
              <Link href="/map" className="btn btn-outline flex items-center gap-2">
                <MapPinIcon className="h-4 w-4" />
                Find Local Impact
              </Link>
              <Link href="/sponsor-demo" className="btn btn-primary flex items-center gap-2">
                <HeartIcon className="h-4 w-4" />
                Sponsor Communities
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}


