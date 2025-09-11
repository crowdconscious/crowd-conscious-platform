import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import AdminAnalytics from '@/components/admin/AdminAnalytics';
import {
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

export default async function AdminAnalyticsPage() {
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

  if (profile?.user_type !== 'admin') {
    redirect('/dashboard/individual');
  }

  // Fetch analytics data
  const analyticsData = await getAnalyticsData(supabase);

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Link 
                href="/dashboard/admin" 
                className="flex items-center gap-2 text-medium-contrast hover:text-high-contrast"
              >
                <ArrowLeftIcon className="h-5 w-5" />
                Back to Dashboard
              </Link>
            </div>
            <h1 className="text-3xl font-bold text-high-contrast mb-2">
              Platform Analytics
            </h1>
            <p className="text-medium-contrast">
              Comprehensive insights and metrics for the Crowd Conscious platform.
            </p>
          </div>

          {/* Analytics Component */}
          <AdminAnalytics data={analyticsData} />
        </main>
      </div>
    </div>
  );
}

async function getAnalyticsData(supabase: any) {
  try {
    // Get user growth data
    const { data: userGrowth } = await supabase
      .from('profiles')
      .select('created_at, user_type')
      .order('created_at', { ascending: true });

    // Get community growth data
    const { data: communityGrowth } = await supabase
      .from('communities')
      .select('created_at, member_count')
      .order('created_at', { ascending: true });

    // Get community needs data
    const { data: communityNeeds } = await supabase
      .from('community_needs')
      .select('created_at, funding_goal, current_funding, status')
      .order('created_at', { ascending: true });

    // Get current totals
    const { count: totalUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const { count: totalCommunities } = await supabase
      .from('communities')
      .select('*', { count: 'exact', head: true });

    const { count: totalBrands } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('user_type', 'brand');

    const { count: totalAdmins } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('user_type', 'admin');

    // Process user growth by month
    const userGrowthByMonth = processGrowthData(userGrowth || [], 'month');
    const communityGrowthByMonth = processGrowthData(communityGrowth || [], 'month');

    // Process user types distribution
    const userTypeDistribution = processUserTypes(userGrowth || []);

    // Process community needs funding
    const fundingData = processFundingData(communityNeeds || []);

    return {
      overview: {
        totalUsers: totalUsers || 0,
        totalCommunities: totalCommunities || 0,
        totalBrands: totalBrands || 0,
        totalAdmins: totalAdmins || 0,
        totalNeeds: communityNeeds?.length || 0,
        totalFundingGoal: communityNeeds?.reduce((sum: number, need: any) => sum + (need.funding_goal || 0), 0) || 0,
        totalFundingRaised: communityNeeds?.reduce((sum: number, need: any) => sum + (need.current_funding || 0), 0) || 0
      },
      growth: {
        users: userGrowthByMonth,
        communities: communityGrowthByMonth
      },
      distribution: {
        userTypes: userTypeDistribution,
        communityNeeds: fundingData
      }
    };
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    return {
      overview: {
        totalUsers: 0,
        totalCommunities: 0,
        totalBrands: 0,
        totalAdmins: 0,
        totalNeeds: 0,
        totalFundingGoal: 0,
        totalFundingRaised: 0
      },
      growth: { users: [], communities: [] },
      distribution: { userTypes: [], communityNeeds: [] }
    };
  }
}

function processGrowthData(data: any[], period: 'month' | 'week'): { period: string; count: number; }[] {
  const grouped = data.reduce((acc: { [key: string]: number }, item) => {
    const date = new Date(item.created_at);
    const key = period === 'month' 
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      : `${date.getFullYear()}-W${getWeekNumber(date)}`;
    
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([period, count]) => ({ period, count: count as number }))
    .sort((a, b) => a.period.localeCompare(b.period));
}

function processUserTypes(users: any[]): { type: string; count: number; percentage: number; }[] {
  const distribution = users.reduce((acc: { [key: string]: number }, user) => {
    const type = user.user_type || 'individual';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(distribution).map(([type, count]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    count: count as number,
    percentage: users.length > 0 ? Math.round((count as number / users.length) * 100) : 0
  }));
}

function processFundingData(needs: any[]): { status: string; count: number; percentage: number; }[] {
  const statusDistribution = needs.reduce((acc: { [key: string]: number }, need) => {
    const status = need.status || 'proposed';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(statusDistribution).map(([status, count]) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1),
    count: count as number,
    percentage: needs.length > 0 ? Math.round((count as number / needs.length) * 100) : 0
  }));
}

function getWeekNumber(date: Date) {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}
