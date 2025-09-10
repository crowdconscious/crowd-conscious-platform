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
              refreshCommunityStats()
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
              refreshImpactPoints()
            }
          )
          .subscribe()

        console.log('🔄 Real-time user dashboard subscriptions activated')
        
        // Refresh data immediately after setting up subscriptions
        refreshCommunityStats()

        // Cleanup function
        return () => {
          supabase.removeChannel(channel)
          console.log('🔇 Real-time user dashboard subscriptions cleaned up')
        }
      } else {
        console.log('❌ User not authenticated, redirecting...')
        router.push('/auth/login')
      }
    }

    checkAuth()
  }, [userId, supabase, router])

  const refreshCommunityStats = async () => {
    setIsUpdating(true)
    try {
      console.log('🔄 Refreshing community stats for user:', userId)
      // Get updated community memberships
      const { data: memberships, error } = await supabase
        .from('community_members')
        .select('community_id, role, joined_at')
        .eq('user_id', userId)

      console.log('🔄 Community memberships query result:', { 
        count: memberships?.length || 0, 
        memberships, 
        error 
      })

      if (!error && memberships) {
        const communityCount = memberships.length
        
        // Update stats
        setStats(prev => ({
          ...prev,
          communityCount
        }))
        
        setLastUpdate(new Date())
        
        // Also refresh impact points since community membership affects points
        refreshImpactPoints()
      } else if (error) {
        console.error('❌ Error in community memberships query:', error)
      }
    } catch (error) {
      console.error('❌ Error refreshing community stats:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const refreshImpactPoints = async () => {
    try {
      // Get community memberships for role bonuses
      const { data: memberships } = await supabase
        .from('community_members')
        .select('role')
        .eq('user_id', userId)

      // Get community needs created
      const { data: needsCreated } = await supabase
        .from('community_needs')
        .select('id')
        .eq('created_by', userId)

      if (memberships) {
        const communityCount = memberships.length
        let impactPoints = 0

        // Base points for community membership
        impactPoints += communityCount * 50

        // Role bonuses
        memberships.forEach((membership: any) => {
          switch (membership.role) {
            case 'founder':
              impactPoints += 100
              break
            case 'admin':
              impactPoints += 50
              break
            case 'moderator':
              impactPoints += 25
              break
          }
        })

        // Community needs created
        if (needsCreated) {
          impactPoints += needsCreated.length * 75
        }

        // Estimated actions participated
        const actionsParticipated = communityCount * 2
        impactPoints += actionsParticipated * 25

        // Estimated sponsorships
        const sponsorshipsGiven = Math.floor(communityCount / 2)
        if (sponsorshipsGiven > 0) {
          impactPoints += sponsorshipsGiven * 100
        }

        // Check for weekly activity bonus (simplified)
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        
        const { data: recentActivity } = await supabase
          .from('community_needs')
          .select('created_at')
          .eq('created_by', userId)
          .gte('created_at', weekAgo.toISOString())

        if (recentActivity && recentActivity.length > 0) {
          impactPoints = Math.floor(impactPoints * 1.1) // 10% bonus
        }

        setStats(prev => ({
          ...prev,
          impactPoints,
          actionsParticipated,
          sponsorshipsGiven
        }))
      }
    } catch (error) {
      console.error('❌ Error refreshing impact points:', error)
    }
  }

  const manualRefresh = async () => {
    setIsUpdating(true)
    await Promise.all([
      refreshCommunityStats(),
      refreshImpactPoints()
    ])
    setIsUpdating(false)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Communities Joined */}
      <div className="bg-card p-6 rounded-lg border relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-medium-contrast">Communities Joined</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.communityCount}</p>
          </div>
          <UsersIcon className="h-8 w-8 text-primary" />
        </div>
        {isUpdating && (
          <div className="absolute top-2 right-2">
            <ArrowPathIcon className="h-4 w-4 text-primary animate-spin" />
          </div>
        )}
      </div>

      {/* Impact Points */}
      <div className="bg-card p-6 rounded-lg border relative">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-medium-contrast">Impact Points</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.impactPoints}</p>
          </div>
          <TrophyIcon className="h-8 w-8 text-primary" />
        </div>
        {isUpdating && (
          <div className="absolute top-2 right-2">
            <ArrowPathIcon className="h-4 w-4 text-primary animate-spin" />
          </div>
        )}
      </div>

      {/* Actions Participated */}
      <div className="bg-card p-6 rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-medium-contrast">Actions Participated</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.actionsParticipated}</p>
          </div>
          <HeartIcon className="h-8 w-8 text-primary" />
        </div>
      </div>

      {/* Communities Sponsored */}
      <div className="bg-card p-6 rounded-lg border">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-medium-contrast">Communities Sponsored</p>
            <p className="text-2xl font-bold text-high-contrast">{stats.sponsorshipsGiven}</p>
          </div>
          <HeartIcon className="h-8 w-8 text-primary" />
        </div>
      </div>

      {/* Real-time Status */}
      <div className="col-span-full">
        <div className="flex items-center justify-between text-xs text-medium-contrast">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isAuthenticated ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span>{isAuthenticated ? 'Real-time updates active' : 'Connecting...'}</span>
            {!isAuthenticated && (
              <span className="text-red-500">(Check authentication)</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span>Last updated: {lastUpdate.toLocaleTimeString()}</span>
            <button
              onClick={manualRefresh}
              disabled={isUpdating || !isAuthenticated}
              className="p-1 text-primary hover:text-primary/80 disabled:opacity-50"
              title="Manual refresh"
            >
              <ArrowPathIcon className={`h-4 w-4 ${isUpdating ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
