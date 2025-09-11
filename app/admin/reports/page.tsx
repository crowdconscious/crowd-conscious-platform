import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminReports from '@/components/admin/AdminReports'

export const metadata = {
  title: 'Platform Reports | Admin Dashboard',
  description: 'Comprehensive platform analytics, community reports, and moderation tools for administrators.',
}

async function getReportsData() {
  const supabase = await createClient()
  
  // Check if user is authenticated and is admin
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user profile to verify admin status
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if (!profile || profile.user_type !== 'admin') {
    redirect('/dashboard')
  }

  try {
    // Platform Growth Metrics
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000))
    const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000))

    // User growth data
    const { data: userGrowth } = await supabase
      .from('profiles')
      .select('created_at, user_type')
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true })

    // Community growth data  
    const { data: communityGrowth } = await supabase
      .from('communities')
      .select('created_at, member_count')
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true })

    // Community needs data
    const { data: needsData } = await supabase
      .from('community_needs')
      .select('created_at, status, funding_goal, current_funding, urgency_level')
      .gte('created_at', thirtyDaysAgo.toISOString())

    // Active communities (with recent activity)
    const { data: activeCommunities } = await supabase
      .from('communities')
      .select(`
        id, name, member_count, created_at,
        community_needs!inner(created_at)
      `)
      .gte('community_needs.created_at', sevenDaysAgo.toISOString())

    // Community engagement metrics
    const { data: membershipData } = await supabase
      .from('community_members')
      .select('joined_at, role, community_id')
      .gte('joined_at', thirtyDaysAgo.toISOString())

    // Platform health metrics
    const { data: communitiesBySize } = await supabase
      .from('communities')
      .select('member_count, created_at')
      .order('member_count', { ascending: false })

    // Recent flagged content (we'll need to add this to schema later)
    const flaggedContent: any[] = []

    return {
      userGrowth: userGrowth || [],
      communityGrowth: communityGrowth || [],
      needsData: needsData || [],
      activeCommunities: activeCommunities || [],
      membershipData: membershipData || [],
      communitiesBySize: communitiesBySize || [],
      flaggedContent,
      error: null
    }

  } catch (error) {
    console.error('Reports data fetch error:', error)
    return {
      userGrowth: [],
      communityGrowth: [],
      needsData: [],
      activeCommunities: [],
      membershipData: [],
      communitiesBySize: [],
      flaggedContent: [],
      error: (error as Error).message
    }
  }
}

export default async function AdminReportsPage() {
  const reportsData = await getReportsData()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Platform Reports & Analytics
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Comprehensive insights into platform performance, community health, and user engagement.
          </p>
        </div>

        <AdminReports reportsData={reportsData} />
      </div>
    </div>
  )
}
