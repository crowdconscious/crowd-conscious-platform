'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  UsersIcon, 
  BuildingOffice2Icon,
  CurrencyDollarIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

interface AdminStats {
  totalUsers: number
  totalCommunities: number
  totalBrands: number
  platformFees: number
}

interface RealtimeAdminStatsProps {
  initialData: AdminStats
}

export default function RealtimeAdminStats({ 
  initialData 
}: RealtimeAdminStatsProps) {
  const [stats, setStats] = useState<AdminStats>(initialData)
  const [isUpdating, setIsUpdating] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const supabase = createClient()

  useEffect(() => {
    // Set up real-time subscriptions for admin dashboard
    const channel = supabase.channel('admin-dashboard-stats')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        (payload) => {
          console.log('👥 Profiles table updated for admin:', payload)
          refreshUserStats()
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
          console.log('🏘️ Communities table updated for admin:', payload)
          refreshCommunityStats()
        }
      )
      .subscribe()

    console.log('🔄 Real-time admin dashboard subscriptions activated')

    // Cleanup
    return () => {
      supabase.removeChannel(channel)
      console.log('🔇 Real-time admin dashboard subscriptions cleaned up')
    }
  }, [supabase])

  const refreshUserStats = async () => {
    setIsUpdating(true)
    try {
      // Get total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      // Get total brands
      const { count: totalBrands } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('user_type', 'brand')

      setStats(prev => ({
        ...prev,
        totalUsers: totalUsers || 0,
        totalBrands: totalBrands || 0
      }))
      
      setLastUpdate(new Date())
    } catch (error) {
      console.error('❌ Error refreshing user stats:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const refreshCommunityStats = async () => {
    setIsUpdating(true)
    try {
      const { count: totalCommunities } = await supabase
        .from('communities')
        .select('*', { count: 'exact', head: true })

      setStats(prev => ({
        ...prev,
        totalCommunities: totalCommunities || 0
      }))
      
      setLastUpdate(new Date())
    } catch (error) {
      console.error('❌ Error refreshing community stats:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const manualRefresh = async () => {
    setIsUpdating(true)
    try {
      await Promise.all([
        refreshUserStats(),
        refreshCommunityStats()
      ])
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Users */}
        <div className="bg-card p-6 rounded-lg border relative">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Total Users</p>
              <p className="text-2xl font-bold text-high-contrast">{stats.totalUsers.toLocaleString()}</p>
            </div>
            <UsersIcon className="h-8 w-8 text-primary" />
          </div>
          {isUpdating && (
            <div className="absolute top-2 right-2">
              <ArrowPathIcon className="h-4 w-4 text-primary animate-spin" />
            </div>
          )}
        </div>

        {/* Communities */}
        <div className="bg-card p-6 rounded-lg border relative">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Communities</p>
              <p className="text-2xl font-bold text-high-contrast">{stats.totalCommunities}</p>
            </div>
            <UsersIcon className="h-8 w-8 text-primary" />
          </div>
          {isUpdating && (
            <div className="absolute top-2 right-2">
              <ArrowPathIcon className="h-4 w-4 text-primary animate-spin" />
            </div>
          )}
        </div>

        {/* Verified Brands */}
        <div className="bg-card p-6 rounded-lg border relative">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Verified Brands</p>
              <p className="text-2xl font-bold text-high-contrast">{stats.totalBrands}</p>
            </div>
            <BuildingOffice2Icon className="h-8 w-8 text-primary" />
          </div>
          {isUpdating && (
            <div className="absolute top-2 right-2">
              <ArrowPathIcon className="h-4 w-4 text-primary animate-spin" />
            </div>
          )}
        </div>

        {/* Platform Revenue */}
        <div className="bg-card p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Platform Revenue</p>
              <p className="text-2xl font-bold text-high-contrast">
                ${stats.platformFees.toLocaleString()}
              </p>
            </div>
            <CurrencyDollarIcon className="h-8 w-8 text-primary" />
          </div>
        </div>
      </div>

      {/* Real-time Status Bar */}
      <div className="mb-6 bg-card p-4 rounded-lg border">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-high-contrast font-medium">Real-time Platform Monitoring</span>
            </div>
            <span className="text-medium-contrast">
              Live updates from database changes
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-medium-contrast">
              Last update: {lastUpdate.toLocaleTimeString()}
            </span>
            <button
              onClick={manualRefresh}
              disabled={isUpdating}
              className="flex items-center gap-1 px-3 py-1 text-primary hover:text-primary/80 disabled:opacity-50 border border-primary/20 rounded-md hover:bg-primary/5"
              title="Refresh all stats"
            >
              <ArrowPathIcon className={`h-4 w-4 ${isUpdating ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
