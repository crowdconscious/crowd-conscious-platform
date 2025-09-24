'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import CommunityCard from './CommunityCard'
import { Database } from '@/lib/supabase/types'
import { useToast } from '@/hooks/use-toast'

type Community = {
  id: string;
  name: string;
  description: string | null;
  core_values: string[];
  member_count: number;
  image_url: string | null;
  logo_url: string | null;
  website_url: string | null;
  location_address: string | null;
  invitation_rules: any;
  created_at: string;
  creator_id: string | null;
}

interface CommunitiesClientProps {
  communities: Community[]
  userCommunityIds: string[]
  user: User
}

export default function CommunitiesClient({ 
  communities, 
  userCommunityIds: initialUserCommunityIds, 
  user 
}: CommunitiesClientProps) {
  const [userCommunityIds, setUserCommunityIds] = useState<string[]>(initialUserCommunityIds)
  const [joiningCommunityId, setJoiningCommunityId] = useState<string | null>(null)
  const [localCommunities, setLocalCommunities] = useState<Community[]>(communities)
  const supabase = createClient()
  const { toast } = useToast()

  const handleJoinCommunity = async (communityId: string) => {
    setJoiningCommunityId(communityId)

    try {
      // Check if already joined locally
      if (userCommunityIds.includes(communityId)) {
        toast({
          title: "Already a member",
          description: "You are already a member of this community!",
          variant: "default",
        })
        setJoiningCommunityId(null)
        return
      }

      // For now, let's implement a simple version that:
      // 1. Updates the member count in the community
      // 2. Tracks membership locally
      
      // Get current community data
      const { data: community, error: communityError } = await supabase
        .from('communities')
        .select('member_count')
        .eq('id', communityId)
        .single()

      if (communityError) {
        throw new Error('Community not found')
      }

      // Increment member count
      const { error: updateError } = await supabase
        .from('communities')
        .update({ member_count: community.member_count + 1 })
        .eq('id', communityId)

      if (updateError) {
        throw updateError
      }

      // Update local state
      setUserCommunityIds(prev => [...prev, communityId])
      
      // Update local community member count for immediate UI feedback
      setLocalCommunities(prev => 
        prev.map(c => 
          c.id === communityId 
            ? { ...c, member_count: c.member_count + 1 }
            : c
        )
      )
      
      // Show success message with better UX
      const communityName = communities.find(c => c.id === communityId)?.name || 'Community'
      toast({
        title: "Welcome to the community! 🎉",
        description: `You've successfully joined ${communityName}. Start exploring and participating in community actions!`,
        variant: "default",
      })

      // TODO: In the future, we'll implement proper membership tracking with:
      // - User profiles table
      // - Community membership table
      // - Role-based permissions
      // - Application workflow for application-based communities

    } catch (error) {
      console.error('Error joining community:', error)
      toast({
        title: "Failed to join community",
        description: error instanceof Error ? error.message : 'Please try again later.',
        variant: "destructive",
      })
    } finally {
      setJoiningCommunityId(null)
    }
  }

  if (!communities || communities.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto max-w-md">
          <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No communities yet</h3>
          <p className="text-gray-400 mb-6">
            Be the first to create a community in your area and start making positive change!
          </p>
          <a 
            href="/communities/create"
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-button text-sm font-medium transition-all duration-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 touch-manipulation bg-primary text-primary-foreground shadow-md hover:bg-primary/90 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 h-10 px-4 py-2"
          >
            Create First Community
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {localCommunities.map((community) => (
        <CommunityCard
          key={community.id}
          community={community}
          isJoined={userCommunityIds.includes(community.id)}
          isJoining={joiningCommunityId === community.id}
          onJoin={() => handleJoinCommunity(community.id)}
        />
      ))}
    </div>
  )
}
