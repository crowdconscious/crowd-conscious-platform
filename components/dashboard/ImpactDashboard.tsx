'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  TrophyIcon, 
  UsersIcon,
  HeartIcon,
  StarIcon,
  CurrencyDollarIcon,
  ClockIcon,
  CalendarDaysIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'

interface ImpactMetrics {
  totalImpactPoints: number
  breakdown: {
    communityMembership: number
    roleBonus: number
    needsCreated: number
    actionsParticipated: number
    sponsorshipRequests: number
    weeklyActivityBonus: number
  }
  achievements: {
    founderCount: number
    adminCount: number
    moderatorCount: number
    needsCreatedCount: number
    sponsorshipCount: number
    totalContribution: number
  }
  recentActivity: Array<{
    id: string
    type: 'community_join' | 'need_created' | 'sponsorship_request'
    title: string
    points: number
    date: string
    community?: string
  }>
  streak: {
    current: number
    longest: number
    lastActivity: string
  }
}

interface ImpactDashboardProps {
  userId: string
}

export default function ImpactDashboard({ userId }: ImpactDashboardProps) {
  const [metrics, setMetrics] = useState<ImpactMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchImpactMetrics()
    
    // Set up real-time updates
    const channel = supabase.channel(`impact-dashboard-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'community_members',
          filter: `user_id=eq.${userId}`
        },
        () => fetchImpactMetrics()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'community_needs',
          filter: `created_by=eq.${userId}`
        },
        () => fetchImpactMetrics()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sponsorship_requests',
          filter: `brand_user_id=eq.${userId}`
        },
        () => fetchImpactMetrics()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  const fetchImpactMetrics = async () => {
    try {
      setLoading(true)
      console.log('🔄 Fetching comprehensive impact metrics for user:', userId)

      // Get community memberships with communities data
      const { data: memberships, error: membershipError } = await supabase
        .from('community_members')
        .select(`
          role,
          joined_at,
          community_id,
          communities (
            name,
            core_values
          )
        `)
        .eq('user_id', userId)

      if (membershipError) throw membershipError

      // Get community needs created
      const { data: needsCreated, error: needsError } = await supabase
        .from('community_needs')
        .select(`
          id,
          title,
          status,
          funding_goal,
          current_funding,
          created_at,
          communities (name)
        `)
        .eq('created_by', userId)

      if (needsError) throw needsError

      // Get sponsorship requests
      const { data: sponsorshipRequests, error: sponsorshipError } = await supabase
        .from('sponsorship_requests')
        .select(`
          id,
          proposed_amount,
          status,
          created_at,
          communities (name)
        `)
        .eq('brand_user_id', userId)

      // Calculate impact points and breakdown
      const communityCount = memberships?.length || 0
      let breakdown = {
        communityMembership: communityCount * 50,
        roleBonus: 0,
        needsCreated: (needsCreated?.length || 0) * 75,
        actionsParticipated: communityCount * 2 * 25, // Estimated
        sponsorshipRequests: (sponsorshipRequests?.length || 0) * 100,
        weeklyActivityBonus: 0
      }

      let achievements = {
        founderCount: 0,
        adminCount: 0,
        moderatorCount: 0,
        needsCreatedCount: needsCreated?.length || 0,
        sponsorshipCount: sponsorshipRequests?.length || 0,
        totalContribution: 0
      }

      // Calculate role bonuses and achievements
      memberships?.forEach((membership: any) => {
        switch (membership.role) {
          case 'founder':
            achievements.founderCount++
            breakdown.roleBonus += 100
            break
          case 'admin':
            achievements.adminCount++
            breakdown.roleBonus += 50
            break
          case 'moderator':
            achievements.moderatorCount++
            breakdown.roleBonus += 25
            break
        }
      })

      // Calculate total contribution from sponsorships
      achievements.totalContribution = sponsorshipRequests?.reduce((total: number, request: any) => 
        total + (request.proposed_amount || 0), 0) || 0

      // Check for weekly activity bonus
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      
      const hasRecentActivity = needsCreated?.some((need: any) => 
        new Date(need.created_at) > weekAgo
      ) || sponsorshipRequests?.some((request: any) => 
        new Date(request.created_at) > weekAgo
      )

      if (hasRecentActivity) {
        const basePoints = Object.values(breakdown).reduce((sum, points) => sum + points, 0)
        breakdown.weeklyActivityBonus = Math.floor(basePoints * 0.1)
      }

      const totalImpactPoints = Object.values(breakdown).reduce((sum, points) => sum + points, 0)

      // Build recent activity timeline
      const recentActivity: any[] = []

      // Add community joins (last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      
      memberships?.forEach((membership: any) => {
        if (new Date(membership.joined_at) > thirtyDaysAgo) {
          recentActivity.push({
            id: `join-${membership.community_id}`,
            type: 'community_join',
            title: `Joined ${membership.communities?.name || 'Unknown Community'}`,
            points: 50 + (membership.role === 'founder' ? 100 : membership.role === 'admin' ? 50 : membership.role === 'moderator' ? 25 : 0),
            date: membership.joined_at,
            community: membership.communities?.name
          })
        }
      })

      // Add needs created
      needsCreated?.forEach((need: any) => {
        recentActivity.push({
          id: `need-${need.id}`,
          type: 'need_created',
          title: `Created need: ${need.title}`,
          points: 75,
          date: need.created_at,
          community: need.communities?.name
        })
      })

      // Add sponsorship requests
      sponsorshipRequests?.forEach((request: any) => {
        recentActivity.push({
          id: `sponsor-${request.id}`,
          type: 'sponsorship_request',
          title: `Submitted sponsorship request`,
          points: 100,
          date: request.created_at,
          community: request.communities?.name
        })
      })

      // Sort by date (most recent first)
      recentActivity.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

      // Calculate activity streak
      const sortedActivity = recentActivity.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      let currentStreak = 0
      let longestStreak = 0
      let tempStreak = 0
      let lastActivityDate = null

      // Simplified streak calculation (consecutive days with activity)
      const activityDates = sortedActivity.map(activity => 
        new Date(activity.date).toDateString()
      )
      const uniqueDates = [...new Set(activityDates)]

      for (let i = 0; i < uniqueDates.length; i++) {
        if (i === 0) {
          tempStreak = 1
        } else {
          const prevDate = new Date(uniqueDates[i - 1])
          const currDate = new Date(uniqueDates[i])
          const dayDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24))
          
          if (dayDiff === 1) {
            tempStreak++
          } else {
            longestStreak = Math.max(longestStreak, tempStreak)
            tempStreak = 1
          }
        }
      }
      
      longestStreak = Math.max(longestStreak, tempStreak)
      currentStreak = tempStreak // Simplified: current streak is the last continuous streak

      setMetrics({
        totalImpactPoints,
        breakdown,
        achievements,
        recentActivity: recentActivity.slice(0, 10), // Last 10 activities
        streak: {
          current: currentStreak,
          longest: longestStreak,
          lastActivity: recentActivity[0]?.date || 'No activity yet'
        }
      })

      console.log('✅ Impact metrics calculated:', {
        totalImpactPoints,
        breakdown,
        achievements,
        activityCount: recentActivity.length
      })

    } catch (error: any) {
      console.error('❌ Error fetching impact metrics:', error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-3 text-medium-contrast">Loading impact metrics...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
        <h3 className="font-semibold text-red-800 dark:text-red-400">Error Loading Impact Data</h3>
        <p className="text-red-700 dark:text-red-300 mt-1">{error}</p>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="text-center py-12">
        <p className="text-medium-contrast">No impact data available</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Impact Overview */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-8 border border-primary/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-high-contrast mb-2">
              {metrics.totalImpactPoints.toLocaleString()} Impact Points
            </h2>
            <p className="text-medium-contrast">Your total positive impact on communities</p>
          </div>
          <div className="bg-primary/20 p-4 rounded-full">
            <TrophyIcon className="h-12 w-12 text-primary" />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <UsersIcon className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-medium-contrast">Communities</span>
            </div>
            <p className="text-xl font-bold text-high-contrast">{metrics.achievements.founderCount + metrics.achievements.adminCount + metrics.achievements.moderatorCount}</p>
          </div>

          <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <HeartIcon className="h-5 w-5 text-red-600" />
              <span className="text-sm font-medium text-medium-contrast">Needs Created</span>
            </div>
            <p className="text-xl font-bold text-high-contrast">{metrics.achievements.needsCreatedCount}</p>
          </div>

          <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <CurrencyDollarIcon className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-medium-contrast">Sponsored</span>
            </div>
            <p className="text-xl font-bold text-high-contrast">${metrics.achievements.totalContribution.toLocaleString()}</p>
          </div>

          <div className="bg-white/50 dark:bg-gray-800/50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <StarIcon className="h-5 w-5 text-yellow-600" />
              <span className="text-sm font-medium text-medium-contrast">Streak</span>
            </div>
            <p className="text-xl font-bold text-high-contrast">{metrics.streak.current} days</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Points Breakdown */}
        <div className="bg-card p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-high-contrast mb-4 flex items-center gap-2">
            <ChartBarIcon className="h-5 w-5" />
            Points Breakdown
          </h3>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-medium-contrast">Community Membership</span>
              <span className="font-semibold text-high-contrast">+{metrics.breakdown.communityMembership}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-medium-contrast">Leadership Roles</span>
              <span className="font-semibold text-high-contrast">+{metrics.breakdown.roleBonus}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-medium-contrast">Needs Created</span>
              <span className="font-semibold text-high-contrast">+{metrics.breakdown.needsCreated}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-medium-contrast">Actions Participated</span>
              <span className="font-semibold text-high-contrast">+{metrics.breakdown.actionsParticipated}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-medium-contrast">Sponsorship Requests</span>
              <span className="font-semibold text-high-contrast">+{metrics.breakdown.sponsorshipRequests}</span>
            </div>
            {metrics.breakdown.weeklyActivityBonus > 0 && (
              <div className="flex justify-between items-center border-t pt-2">
                <span className="text-green-600 dark:text-green-400">Weekly Activity Bonus</span>
                <span className="font-semibold text-green-600 dark:text-green-400">+{metrics.breakdown.weeklyActivityBonus}</span>
              </div>
            )}
            <div className="flex justify-between items-center border-t pt-2 font-bold">
              <span className="text-high-contrast">Total Points</span>
              <span className="text-primary">{metrics.totalImpactPoints.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-card p-6 rounded-lg border">
          <h3 className="text-lg font-semibold text-high-contrast mb-4 flex items-center gap-2">
            <ClockIcon className="h-5 w-5" />
            Recent Activity
          </h3>
          
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {metrics.recentActivity.length > 0 ? (
              metrics.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                  <div className={`p-2 rounded-full ${
                    activity.type === 'community_join' ? 'bg-blue-100 dark:bg-blue-900' :
                    activity.type === 'need_created' ? 'bg-green-100 dark:bg-green-900' :
                    'bg-purple-100 dark:bg-purple-900'
                  }`}>
                    {activity.type === 'community_join' ? (
                      <UsersIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    ) : activity.type === 'need_created' ? (
                      <HeartIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <CurrencyDollarIcon className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-high-contrast text-sm">{activity.title}</p>
                    {activity.community && (
                      <p className="text-xs text-medium-contrast">{activity.community}</p>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-medium-contrast">
                        {new Date(activity.date).toLocaleDateString()}
                      </span>
                      <span className="text-xs font-semibold text-primary">+{activity.points} pts</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-medium-contrast">
                <p>No recent activity</p>
                <p className="text-sm mt-1">Start participating in communities to build your impact!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-card p-6 rounded-lg border">
        <h3 className="text-lg font-semibold text-high-contrast mb-4 flex items-center gap-2">
          <StarIcon className="h-5 w-5" />
          Achievements
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-blue-500/10 to-blue-600/10 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-blue-800 dark:text-blue-400 mb-2">Community Leader</h4>
            <p className="text-sm text-medium-contrast mb-2">
              {metrics.achievements.founderCount} founder{metrics.achievements.founderCount !== 1 ? 's' : ''}, {' '}
              {metrics.achievements.adminCount} admin role{metrics.achievements.adminCount !== 1 ? 's' : ''}
            </p>
            <div className="text-xs text-blue-600 dark:text-blue-400">
              +{metrics.breakdown.roleBonus} bonus points
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-500/10 to-green-600/10 p-4 rounded-lg border border-green-200 dark:border-green-800">
            <h4 className="font-semibold text-green-800 dark:text-green-400 mb-2">Need Creator</h4>
            <p className="text-sm text-medium-contrast mb-2">
              Created {metrics.achievements.needsCreatedCount} community need{metrics.achievements.needsCreatedCount !== 1 ? 's' : ''}
            </p>
            <div className="text-xs text-green-600 dark:text-green-400">
              +{metrics.breakdown.needsCreated} points earned
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500/10 to-purple-600/10 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
            <h4 className="font-semibold text-purple-800 dark:text-purple-400 mb-2">Community Supporter</h4>
            <p className="text-sm text-medium-contrast mb-2">
              {metrics.achievements.sponsorshipCount} sponsorship request{metrics.achievements.sponsorshipCount !== 1 ? 's' : ''}
            </p>
            <div className="text-xs text-purple-600 dark:text-purple-400">
              ${metrics.achievements.totalContribution.toLocaleString()} total contribution
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
