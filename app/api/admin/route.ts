import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Get admin dashboard data
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user is platform admin
  const { data: adminCheck } = await supabase
    .from('platform_admins')
    .select('permissions, is_super_admin')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single()

  if (!adminCheck) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
  }

  try {
    // Get platform overview statistics
    const [communitiesResult, usersResult, sponsorshipsResult, analyticsResult] = await Promise.all([
      // Total communities
      supabase
        .from('communities')
        .select('id, is_active, created_at')
        .order('created_at', { ascending: false }),
      
      // Total users by type
      supabase
        .from('users')
        .select('id, user_type, created_at, is_active'),
      
      // Recent sponsorships
      supabase
        .from('brand_sponsorships')
        .select(`
          id, sponsored_amount, platform_commission, 
          sponsorship_status, sponsorship_date,
          brand_sponsorships!brand_user_id(id),
          community_needs!community_need_id(title, communities!community_id(name))
        `)
        .order('sponsorship_date', { ascending: false })
        .limit(10),
      
      // Platform analytics
      supabase
        .from('platform_analytics')
        .select('metric_type, metric_value, recorded_date')
        .eq('metric_type', 'commission_earned')
        .gte('recorded_date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
    ])

    // Calculate stats
    const totalCommunities = communitiesResult.data?.length || 0
    const activeCommunities = communitiesResult.data?.filter(c => c.is_active).length || 0
    
    const totalUsers = usersResult.data?.length || 0
    const individuals = usersResult.data?.filter(u => u.user_type === 'individual').length || 0
    const brands = usersResult.data?.filter(u => u.user_type === 'brand').length || 0
    
    const totalSponsorships = sponsorshipsResult.data?.length || 0
    const completedSponsorships = sponsorshipsResult.data?.filter(s => s.sponsorship_status === 'completed').length || 0
    
    const totalRevenue = sponsorshipsResult.data
      ?.filter(s => s.sponsorship_status === 'completed')
      ?.reduce((sum, s) => sum + (s.platform_commission || 0), 0) || 0

    return NextResponse.json({
      overview: {
        totalCommunities,
        activeCommunities,
        totalUsers,
        individuals,
        brands,
        totalSponsorships,
        completedSponsorships,
        totalRevenue
      },
      recentSponsorships: sponsorshipsResult.data || [],
      revenueAnalytics: analyticsResult.data || [],
      adminPermissions: adminCheck
    })
  } catch (error) {
    console.error('Admin dashboard error:', error)
    return NextResponse.json({ error: 'Failed to load admin data' }, { status: 500 })
  }
}


