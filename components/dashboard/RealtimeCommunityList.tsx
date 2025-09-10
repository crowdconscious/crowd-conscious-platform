'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import {
  UsersIcon,
  ChevronRightIcon,
  PlusIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'

interface Community {
  id: string
  name: string
  memberCount: number
  coreValues: string[]
  lastActivity: string
  role: string
}

interface RealtimeCommunityListProps {
  userId: string
  initialCommunities: Community[]
}

export default function RealtimeCommunityList({
  userId,
  initialCommunities
}: RealtimeCommunityListProps) {
  const [communities, setCommunities] = useState<Community[]>(initialCommunities)
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const supabase = createClient()

  useEffect(() => {
    // Set up real-time subscription for community membership changes
    const channel = supabase.channel(`user-communities-${userId}`)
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
          refreshCommunities()
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'communities'
        },
        (payload) => {
          console.log('🔄 Community updated:', payload)
          // Only refresh if this user is a member of the updated community
          const updatedCommunityId = payload.new.id
          if (communities.some(c => c.id === updatedCommunityId)) {
            refreshCommunities()
          }
        }
      )
      .subscribe()

    console.log('🔄 Real-time community list subscriptions activated')

    // Cleanup
    return () => {
      supabase.removeChannel(channel)
      console.log('🔇 Real-time community list subscriptions cleaned up')
    }
  }, [userId, supabase, communities])

  const refreshCommunities = async () => {
    setIsLoading(true)
    try {
      const { data: memberships, error } = await supabase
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
        .order('joined_at', { ascending: false })

      if (!error && memberships) {
        const formattedCommunities = memberships.map((membership: any) => {
          const community = membership.communities
          return {
            id: membership.community_id,
            name: community?.name || 'Unknown Community',
            memberCount: community?.member_count || 0,
            coreValues: community?.core_values || [],
            lastActivity: formatTimeSince(community?.created_at || membership.joined_at),
            role: membership.role
          }
        })

        setCommunities(formattedCommunities)
        setLastUpdate(new Date())
        
        console.log('✅ Communities refreshed:', formattedCommunities.length)
      } else {
        console.error('❌ Error refreshing communities:', error)
      }
    } catch (error) {
      console.error('❌ Error refreshing communities:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const manualRefresh = async () => {
    await refreshCommunities()
  }

  return (
    <div className="bg-card p-6 rounded-lg border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-high-contrast">My Communities</h2>
        <div className="flex items-center gap-2">
          {isLoading && (
            <ArrowPathIcon className="h-4 w-4 text-primary animate-spin" />
          )}
          <Link href="/communities" className="flex items-center gap-1 text-primary hover:text-primary/80">
            View All
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
      
      <div className="space-y-4">
        {communities.length > 0 ? (
          communities.slice(0, 3).map((community) => (
            <Link
              key={community.id}
              href={`/communities/${community.id}`}
              className="flex items-center justify-between p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
            >
              <div>
                <h3 className="font-medium text-high-contrast">{community.name}</h3>
                <p className="text-sm text-medium-contrast">
                  {community.memberCount} members • {community.lastActivity} • Role: {community.role}
                </p>
                {community.coreValues && community.coreValues.length > 0 && (
                  <div className="flex gap-1 mt-1">
                    {community.coreValues.slice(0, 2).map((value: string) => (
                      <span key={value} className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
                        {value.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <ChevronRightIcon className="h-5 w-5 text-medium-contrast" />
            </Link>
          ))
        ) : (
          <div className="text-center py-8 text-medium-contrast">
            <UsersIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No communities joined yet.</p>
            <p className="text-sm mt-1">Start by exploring communities or creating your own!</p>
          </div>
        )}
      </div>
      
      <div className="flex justify-between items-center mt-4 pt-4 border-t">
        <Link href="/communities/create" className="flex items-center gap-2 text-primary hover:text-primary/80">
          <PlusIcon className="h-4 w-4" />
          Create New Community
        </Link>
        
        <div className="flex items-center gap-2 text-xs text-medium-contrast">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Live updates</span>
          <button
            onClick={manualRefresh}
            disabled={isLoading}
            className="p-1 text-primary hover:text-primary/80 disabled:opacity-50"
            title="Refresh communities"
          >
            <ArrowPathIcon className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  )
}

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
