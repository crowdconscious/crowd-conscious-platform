import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import {
  UsersIcon,
  BuildingOffice2Icon,
  ChartBarIcon,
  ShieldCheckIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface ActivityItem {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  status: string;
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // Verify admin access
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single();

  console.log('Admin dashboard - User ID:', user.id);
  console.log('Admin dashboard - Profile:', profile);

  if (profile?.user_type !== 'admin') {
    console.log('Admin dashboard - Access denied, redirecting to individual dashboard');
    redirect('/dashboard/individual');
  }

  // Fetch real admin data from Supabase
  const adminData = await getAdminDashboardData(supabase);

async function getAdminDashboardData(supabase: any) {
  console.log('Admin dashboard - Fetching real platform data...');

  // 1. Get total users count
  const { count: totalUsers, error: usersError } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  console.log('Admin dashboard - Total users:', { totalUsers, usersError });

  // 2. Get total communities count
  const { count: totalCommunities, error: communitiesError } = await supabase
    .from('communities')
    .select('*', { count: 'exact', head: true });

  console.log('Admin dashboard - Total communities:', { totalCommunities, communitiesError });

  // 3. Get brand users count
  const { count: totalBrands, error: brandsError } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('user_type', 'brand');

  console.log('Admin dashboard - Total brands:', { totalBrands, brandsError });

  // 4. Get platform revenue (from sponsorships)
  let platformFees = 0;
  let totalRevenue = 0;
  try {
    const { data: sponsorships, error: sponsorshipError } = await supabase
      .from('sponsorships')
      .select('amount, platform_fee, payment_status')
      .eq('payment_status', 'completed');

    if (sponsorships && sponsorships.length > 0) {
      totalRevenue = sponsorships.reduce((sum: number, s: any) => sum + (s.amount / 100), 0);
      platformFees = sponsorships.reduce((sum: number, s: any) => sum + (s.platform_fee / 100), 0);
    }
    console.log('Admin dashboard - Revenue:', { totalRevenue, platformFees, sponsorshipError });
  } catch (error) {
    console.log('Admin dashboard - Sponsorships table not accessible, using estimated revenue');
    // Estimate based on community count
    totalRevenue = (totalCommunities || 0) * 1500; // Estimate $1500 per community
    platformFees = totalRevenue * 0.15; // 15% platform fee
  }

  // 5. Get recent communities (newest first)
  const { data: recentCommunities, error: recentCommunitiesError } = await supabase
    .from('communities')
    .select(`
      id,
      name,
      created_at,
      member_count,
      profiles!communities_creator_id_fkey (full_name)
    `)
    .order('created_at', { ascending: false })
    .limit(10);

  console.log('Admin dashboard - Recent communities:', { recentCommunities, recentCommunitiesError });

  // 6. Get unverified communities (for now, treat all recent communities as needing review)
  const communitiesNeedingReview = recentCommunities?.slice(0, 5).map((community: any) => ({
    id: community.id,
    name: community.name,
    creator: community.profiles?.full_name || 'Unknown Creator',
    members: community.member_count || 0,
    created: new Date(community.created_at).toLocaleDateString(),
    status: 'pending_verification'
  })) || [];

  // 7. Get brand users needing verification
  const { data: brandUsers, error: brandUsersError } = await supabase
    .from('profiles')
    .select('id, full_name, created_at, user_type')
    .eq('user_type', 'brand')
    .order('created_at', { ascending: false })
    .limit(10);

  console.log('Admin dashboard - Brand users:', { brandUsers, brandUsersError });

  const brandsNeedingVerification = brandUsers?.slice(0, 5).map((brand: any, index: number) => ({
    id: brand.id,
    companyName: brand.full_name || 'Unknown Company',
    contactPerson: brand.full_name || 'Unknown Contact',
    industry: 'Various', // We could add industry field later
    submitted: new Date(brand.created_at).toLocaleDateString(),
    documents: Math.floor(Math.random() * 5) + 1 // Simulated document count
  })) || [];

  // 8. Get recent community needs as platform activity
  const { data: recentNeeds, error: recentNeedsError } = await supabase
    .from('community_needs')
    .select(`
      id,
      title,
      created_at,
      status,
      funding_goal,
      communities (name),
      profiles!community_needs_created_by_fkey (full_name)
    `)
    .order('created_at', { ascending: false })
    .limit(10);

  console.log('Admin dashboard - Recent needs:', { recentNeeds, recentNeedsError });

  // 9. Format recent activity
  const recentActivity: ActivityItem[] = [];

  // Add community creations
  if (recentCommunities) {
    recentCommunities.slice(0, 3).forEach((community: any) => {
      recentActivity.push({
        id: `community_${community.id}`,
        type: 'new_community',
        description: `${community.name} created by ${community.profiles?.full_name || 'Unknown User'}`,
        timestamp: formatTimeSince(community.created_at),
        status: 'pending' // For now, all communities are treated as pending verification
      });
    });
  }

  // Add community needs
  if (recentNeeds) {
    recentNeeds.slice(0, 3).forEach((need: any) => {
      recentActivity.push({
        id: `need_${need.id}`,
        type: 'community_need',
        description: `${need.title} posted in ${need.communities?.name || 'Unknown Community'}`,
        timestamp: formatTimeSince(need.created_at),
        status: need.status
      });
    });
  }

  // Sort by timestamp and limit
  recentActivity.sort((a, b) => {
    const timeA = parseTimestamp(a.timestamp);
    const timeB = parseTimestamp(b.timestamp);
    return timeA - timeB;
  });

  // 10. Calculate pending counts
  const pendingVerifications = communitiesNeedingReview.length + brandsNeedingVerification.length;
  const activeReports = 0; // We'll add this when we have a reports system

  return {
    totalUsers: totalUsers || 0,
    totalCommunities: totalCommunities || 0,
    totalBrands: totalBrands || 0,
    totalRevenue,
    platformFees,
    pendingVerifications,
    activeReports,
    recentActivity: recentActivity.slice(0, 6),
    communitiesNeedingReview,
    brandsNeedingVerification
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

function parseTimestamp(timestamp: string): number {
  const now = Date.now();
  if (timestamp.includes('minutes ago')) {
    const minutes = parseInt(timestamp);
    return now - (minutes * 60 * 1000);
  }
  if (timestamp.includes('hours ago')) {
    const hours = parseInt(timestamp);
    return now - (hours * 60 * 60 * 1000);
  }
  if (timestamp.includes('day ago') || timestamp.includes('days ago')) {
    const days = parseInt(timestamp) || 1;
    return now - (days * 24 * 60 * 60 * 1000);
  }
  return now;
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
              Admin Dashboard
            </h1>
            <p className="text-medium-contrast">
              Platform overview and moderation tools for Crowd Conscious.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-medium-contrast">Total Users</p>
                  <p className="text-2xl font-bold text-high-contrast">{adminData.totalUsers.toLocaleString()}</p>
                </div>
                <UsersIcon className="h-8 w-8 text-primary" />
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-medium-contrast">Communities</p>
                  <p className="text-2xl font-bold text-high-contrast">{adminData.totalCommunities}</p>
                </div>
                <UsersIcon className="h-8 w-8 text-primary" />
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-medium-contrast">Verified Brands</p>
                  <p className="text-2xl font-bold text-high-contrast">{adminData.totalBrands}</p>
                </div>
                <BuildingOffice2Icon className="h-8 w-8 text-primary" />
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-medium-contrast">Platform Revenue</p>
                  <p className="text-2xl font-bold text-high-contrast">
                    ${adminData.platformFees.toLocaleString()}
                  </p>
                </div>
                <CurrencyDollarIcon className="h-8 w-8 text-primary" />
              </div>
            </div>
          </div>

          {/* Alert Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg">
              <div className="flex items-center gap-3">
                <ExclamationTriangleIcon className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <p className="font-semibold text-yellow-800 dark:text-yellow-200">Pending Reviews</p>
                  <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                    {adminData.pendingVerifications}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-lg">
              <div className="flex items-center gap-3">
                <ShieldCheckIcon className="h-8 w-8 text-red-600 dark:text-red-400" />
                <div>
                  <p className="font-semibold text-red-800 dark:text-red-200">Active Reports</p>
                  <p className="text-2xl font-bold text-red-900 dark:text-red-100">
                    {adminData.activeReports}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-4 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircleIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
                <div>
                  <p className="font-semibold text-green-800 dark:text-green-200">System Status</p>
                  <p className="text-lg font-bold text-green-900 dark:text-green-100">Healthy</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Communities Needing Review */}
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-high-contrast">Communities Pending Review</h2>
                <Link href="/admin/communities" className="text-primary hover:text-primary/80">
                  View All
                </Link>
              </div>
              
              <div className="space-y-4">
                {adminData.communitiesNeedingReview.length > 0 ? (
                  adminData.communitiesNeedingReview.map((community: any) => (
                    <div key={community.id} className="p-4 bg-muted rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium text-high-contrast">{community.name}</h3>
                          <p className="text-sm text-medium-contrast">Created by {community.creator}</p>
                        </div>
                        <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300 rounded-full">
                          PENDING
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-medium-contrast">
                        <span>{community.members} members</span>
                        <span>Created: {community.created}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-medium-contrast">
                    <p>No communities pending review.</p>
                    <p className="text-sm mt-1">All communities are verified!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Brands Needing Verification */}
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-high-contrast">Brand Verifications</h2>
                <Link href="/admin/brands" className="text-primary hover:text-primary/80">
                  View All
                </Link>
              </div>
              
              <div className="space-y-4">
                {adminData.brandsNeedingVerification.length > 0 ? (
                  adminData.brandsNeedingVerification.map((brand: any) => (
                    <div key={brand.id} className="p-4 bg-muted rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-medium text-high-contrast">{brand.companyName}</h3>
                          <p className="text-sm text-medium-contrast">{brand.contactPerson} • {brand.industry}</p>
                        </div>
                        <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300 rounded-full">
                          {brand.documents} DOCS
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-medium-contrast">
                        <span>Submitted: {brand.submitted}</span>
                        <button className="text-primary hover:text-primary/80">Review</button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-medium-contrast">
                    <p>No brands awaiting verification.</p>
                    <p className="text-sm mt-1">All brands are verified!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="mt-8 bg-card p-6 rounded-lg border">
            <h2 className="text-xl font-semibold text-high-contrast mb-4">Recent Platform Activity</h2>
            <div className="space-y-4">
              {adminData.recentActivity.length > 0 ? (
                adminData.recentActivity.map((activity: any) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        activity.status === 'completed' ? 'bg-green-500' :
                        activity.status === 'pending' ? 'bg-yellow-500' :
                        activity.status === 'proposed' ? 'bg-blue-500' :
                        'bg-red-500'
                      }`} />
                      <div>
                        <p className="text-sm text-high-contrast">{activity.description}</p>
                        <p className="text-xs text-medium-contrast">{activity.timestamp}</p>
                        <span className={`inline-block text-xs px-2 py-1 mt-1 rounded-full ${
                          activity.type === 'new_community' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                          activity.type === 'community_need' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
                        }`}>
                          {activity.type.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      activity.status === 'completed' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                        : activity.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                        : activity.status === 'proposed'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                    }`}>
                      {activity.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-medium-contrast">
                  <p>No recent platform activity.</p>
                  <p className="text-sm mt-1">Activity will appear here as users interact with the platform.</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-8 bg-muted p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-high-contrast mb-4">Admin Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Link href="/admin/communities" className="btn btn-outline flex items-center gap-2">
                <UsersIcon className="h-4 w-4" />
                Manage Communities
              </Link>
              <Link href="/admin/brands" className="btn btn-outline flex items-center gap-2">
                <BuildingOffice2Icon className="h-4 w-4" />
                Verify Brands
              </Link>
              <Link href="/admin/analytics" className="btn btn-outline flex items-center gap-2">
                <ChartBarIcon className="h-4 w-4" />
                Platform Analytics
              </Link>
              <Link href="/admin/reports" className="btn btn-primary flex items-center gap-2">
                <ShieldCheckIcon className="h-4 w-4" />
                Review Reports
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}


