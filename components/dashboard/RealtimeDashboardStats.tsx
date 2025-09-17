'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { 
  UsersIcon, 
  TrophyIcon, 
  HeartIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

interface RealtimeDashboardStatsProps {
  userId: string
  initialData: {
    communityCount: number
    impactPoints: number
    actionsParticipated: number
    sponsorshipsGiven: number
  }
}

export default function RealtimeDashboardStats({ 
  userId, 
  initialData 
}: RealtimeDashboardStatsProps) {
  const [stats, setStats] = useState(initialData)
  const [isUpdating, setIsUpdating] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    // Check authentication first
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setIsAuthenticated(true)
        console.log('✅ User authenticated for real-time updates:', user.id)
        
        // Set up real-time subscriptions only if authenticated
        const channel = supabase.channel(`user-dashboard-${userId}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'community_members',
              filter: `user_id=eq.${userId}`
            },
            (payload) => {
              console.log('🔄 User community membership changed:', payload)
              refreshAllStats()
            }
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'community_needs',
              filter: `created_by=eq.${userId}`
            },
            (payload) => {
              console.log('🔄 User community needs changed:', payload)
              refreshAllStats()
            }
          )
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'sponsorship_requests',
              filter: `brand_user_id=eq.${userId}`
            },
            (payload) => {
              console.log('🔄 User sponsorship requests changed:', payload)
              refreshAllStats()
            }
          )
          .subscribe()

        console.log('🔄 Real-time user dashboard subscriptions activated')
        
        // Refresh data immediately after setting up subscriptions
        refreshAllStats()

        // Set up periodic refresh every 30 seconds
        const interval = setInterval(() => {
          console.log('⏰ Periodic refresh triggered')
          refreshAllStats()
        }, 30000)

        // Cleanup function
        return () => {
          supabase.removeChannel(channel)
          clearInterval(interval)
          console.log('🔇 Real-time user dashboard subscriptions cleaned up')
        }
      } else {
        console.log('❌ User not authenticated, redirecting...')
        router.push('/auth/login')
      }
    }

    checkAuth()
  }, [userId, supabase, router])

  const refreshAllStats = async () => {
    setIsUpdating(true)
    try {
      console.log('🔄 Refreshing all dashboard stats for user:', userId)
      
      // Get community memberships with detailed role information
      const { data: memberships, error: membershipError } = await supabase
        .from('community_members')
        .select('role, joined_at, community_id')
        .eq('user_id', userId)

      console.log('📊 Memberships query result:', { memberships, membershipError })

      if (membershipError) {
        console.error('❌ Error fetching memberships:', membershipError)
        return
      }

      // Get community needs created by user
      const { data: needsCreated, error: needsError } = await supabase
        .from('community_needs')
        .select('id, title, status, created_at')
        .eq('created_by', userId)

      console.log('📊 Needs created query result:', { needsCreated, needsError })

      // Get sponsorship requests submitted by user (if user is a brand)
      const { data: sponsorshipRequests, error: sponsorshipError } = await supabase
        .from('sponsorship_requests')
        .select('id, proposed_amount, status, created_at')
        .eq('brand_user_id', userId)

      console.log('📊 Sponsorship requests query result:', { sponsorshipRequests, sponsorshipError })

      if (memberships) {
        const communityCount = memberships.length
        let impactPoints = 0
        let founderRoles = 0
        let adminRoles = 0
        let moderatorRoles = 0

        // Base points for community membership (50 points each)
        impactPoints += communityCount * 50
        console.log(`📈 Base membership points: ${communityCount} × 50 = ${communityCount * 50}`)

        // Role bonuses
        memberships.forEach((membership: any) => {
          switch (membership.role) {
            case 'founder':
              founderRoles++
              impactPoints += 100
              break
            case 'admin':
              adminRoles++
              impactPoints += 50
              break
            case 'moderator':
              moderatorRoles++
              impactPoints += 25
              break
          }
        })

        console.log(`📈 Role bonuses: Founders(${founderRoles} × 100), Admins(${adminRoles} × 50), Moderators(${moderatorRoles} × 25)`)

        // Points for community needs created (75 points each)
        const needsCount = needsCreated?.length || 0
        impactPoints += needsCount * 75
        console.log(`📈 Community needs created: ${needsCount} × 75 = ${needsCount * 75}`)

        // Estimate actions participated (2 per community × 25 points)
        const actionsParticipated = communityCount * 2
        impactPoints += actionsParticipated * 25
        console.log(`📈 Estimated actions: ${actionsParticipated} × 25 = ${actionsParticipated * 25}`)

        // Sponsorship bonuses (100 points per sponsorship request)
        const sponsorshipCount = sponsorshipRequests?.length || 0
        impactPoints += sponsorshipCount * 100
        console.log(`📈 Sponsorship requests: ${sponsorshipCount} × 100 = ${sponsorshipCount * 100}`)

        // Weekly activity bonus (10% if recent activity)
        const hasRecentActivity = needsCreated?.some((need: any) => {
          const needDate = new Date(need.created_at)
          const weekAgo = new Date()
          weekAgo.setDate(weekAgo.getDate() - 7)
          return needDate > weekAgo
        }) || false

        if (hasRecentActivity) {
          const bonus = Math.floor(impactPoints * 0.1)
          impactPoints = Math.floor(impactPoints * 1.1)
          console.log(`📈 Weekly activity bonus applied: +10% (+${bonus} points)`)
        }

        console.log(`🎯 Total calculated impact points: ${impactPoints}`)

        // Update all stats at once
        setStats({
          communityCount,
          impactPoints,
          actionsParticipated,
          sponsorshipsGiven: sponsorshipCount
        })
        
        setLastUpdate(new Date())
        console.log('✅ All dashboard stats updated successfully')
      }
    } catch (error) {
      console.error('❌ Error refreshing dashboard stats:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Communities Joined */}
      <div className="bg-card p-6 rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-medium-contrast">Communities Joined</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.communityCount}</p>
          </div>
          <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
            <UsersIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </div>

      {/* Impact Points */}
      <div className="bg-card p-6 rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-medium-contrast">Impact Points</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.impactPoints.toLocaleString()}</p>
          </div>
          <div className="bg-green-100 dark:bg-green-900 p-3 rounded-full">
            <TrophyIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
        </div>
      </div>

      {/* Actions Participated */}
      <div className="bg-card p-6 rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-medium-contrast">Actions Taken</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.actionsParticipated}</p>
          </div>
          <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-full">
            <HeartIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
      </div>

      {/* Sponsorships Given */}
      <div className="bg-card p-6 rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-medium-contrast">Sponsorships</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.sponsorshipsGiven}</p>
          </div>
          <div className="bg-orange-100 dark:bg-orange-900 p-3 rounded-full">
            <ArrowPathIcon className={`h-6 w-6 text-orange-600 dark:text-orange-400 ${isUpdating ? 'animate-spin' : ''}`} />
          </div>
        </div>
        {isAuthenticated && (
          <div className="mt-2 text-xs text-medium-contrast">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  )
}