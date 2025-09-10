'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { RealtimeChannel } from '@supabase/supabase-js'

interface DashboardMetrics {
  totalUsers?: number
  totalCommunities?: number
  totalBrands?: number
  recentActivity?: any[]
  lastUpdated?: Date
}

export function useRealtimeDashboard(initialData?: DashboardMetrics) {
  const [metrics, setMetrics] = useState<DashboardMetrics>(initialData || {})
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    let channel: RealtimeChannel

    const setupRealtimeSubscription = () => {
      // Create a channel for dashboard updates
      channel = supabase.channel('dashboard-updates')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'profiles'
          },
          (payload) => {
            console.log('👥 Users table updated:', payload)
            // Update user count when profiles change
            refreshUserCount()
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'communities'
          },
          (payload) => {
            console.log('🏘️ Communities table updated:', payload)
            // Update community count and recent activity
            refreshCommunityData()
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'community_needs'
          },
          (payload) => {
            console.log('📋 Community needs updated:', payload)
            // Update recent activity with new needs
            refreshRecentActivity()
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'community_members'
          },
          (payload) => {
            console.log('👤 Community membership updated:', payload)
            // Update community member counts
            refreshCommunityData()
          }
        )
        .subscribe()

      console.log('🔄 Real-time dashboard subscriptions activated')
    }

    const refreshUserCount = async () => {
      try {
        const { count: totalUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })

        const { count: totalBrands } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .eq('user_type', 'brand')

        setMetrics(prev => ({
          ...prev,
          totalUsers: totalUsers || 0,
          totalBrands: totalBrands || 0,
          lastUpdated: new Date()
        }))
      } catch (error) {
        console.error('❌ Error refreshing user count:', error)
      }
    }

    const refreshCommunityData = async () => {
      try {
        const { count: totalCommunities } = await supabase
          .from('communities')
          .select('*', { count: 'exact', head: true })

        setMetrics(prev => ({
          ...prev,
          totalCommunities: totalCommunities || 0,
          lastUpdated: new Date()
        }))
      } catch (error) {
        console.error('❌ Error refreshing community data:', error)
      }
    }

    const refreshRecentActivity = async () => {
      try {
        // Get recent community needs
        const { data: recentNeeds } = await supabase
          .from('community_needs')
          .select(`
            id,
            title,
            created_at,
            status,
            communities (name),
            profiles!community_needs_created_by_fkey (full_name)
          `)
          .order('created_at', { ascending: false })
          .limit(5)

        // Get recent communities
        const { data: recentCommunities } = await supabase
          .from('communities')
          .select(`
            id,
            name,
            created_at,
            profiles!communities_creator_id_fkey (full_name)
          `)
          .order('created_at', { ascending: false })
          .limit(3)

        const recentActivity = []

        // Add community creations
        if (recentCommunities) {
          recentCommunities.forEach((community: any) => {
            recentActivity.push({
              id: `community_${community.id}`,
              type: 'new_community',
              description: `${community.name} created by ${community.profiles?.full_name || 'Unknown User'}`,
              timestamp: formatTimeSince(community.created_at),
              status: 'pending'
            })
          })
        }

        // Add community needs
        if (recentNeeds) {
          recentNeeds.forEach((need: any) => {
            recentActivity.push({
              id: `need_${need.id}`,
              type: 'community_need',
              description: `${need.title} posted in ${need.communities?.name || 'Unknown Community'}`,
              timestamp: formatTimeSince(need.created_at),
              status: need.status
            })
          })
        }

        // Sort by timestamp
        recentActivity.sort((a, b) => {
          const timeA = parseTimestamp(a.timestamp)
          const timeB = parseTimestamp(b.timestamp)
          return timeA - timeB
        })

        setMetrics(prev => ({
          ...prev,
          recentActivity: recentActivity.slice(0, 6),
          lastUpdated: new Date()
        }))
      } catch (error) {
        console.error('❌ Error refreshing recent activity:', error)
      }
    }

    // Setup subscriptions
    setupRealtimeSubscription()

    // Cleanup function
    return () => {
      if (channel) {
        supabase.removeChannel(channel)
        console.log('🔇 Real-time dashboard subscriptions cleaned up')
      }
    }
  }, [supabase])

  const manualRefresh = async () => {
    setIsLoading(true)
    try {
      // Refresh all data manually
      const [usersResult, communitiesResult, brandsResult] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('communities').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('user_type', 'brand')
      ])

      setMetrics(prev => ({
        ...prev,
        totalUsers: usersResult.count || 0,
        totalCommunities: communitiesResult.count || 0,
        totalBrands: brandsResult.count || 0,
        lastUpdated: new Date()
      }))
    } catch (error) {
      console.error('❌ Error during manual refresh:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    metrics,
    isLoading,
    manualRefresh
  }
}

// Helper functions
function formatTimeSince(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInMs = now.getTime() - date.getTime()
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60))
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60))

  if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`
  if (diffInHours < 24) return `${diffInHours} hours ago`
  if (diffInDays === 1) return '1 day ago'
  return `${diffInDays} days ago`
}

function parseTimestamp(timestamp: string): number {
  const now = Date.now()
  if (timestamp.includes('minutes ago')) {
    const minutes = parseInt(timestamp)
    return now - (minutes * 60 * 1000)
  }
  if (timestamp.includes('hours ago')) {
    const hours = parseInt(timestamp)
    return now - (hours * 60 * 60 * 1000)
  }
  if (timestamp.includes('day ago') || timestamp.includes('days ago')) {
    const days = parseInt(timestamp) || 1
    return now - (days * 24 * 60 * 60 * 1000)
  }
  return now
}
