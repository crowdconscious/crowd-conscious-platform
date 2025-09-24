'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import CommunityMediaPanel from '@/components/community/CommunityMediaPanel'
import JoinCommunityButton from '@/components/community/communities/JoinCommunityButton'
import SponsorsPanel from '@/components/community/SponsorsPanel'
import CommunityPollsPanel from '@/components/community/CommunityPollsPanel'
import CommunityEventsPanel from '@/components/community/CommunityEventsPanel'
import CommunityChallengesPanel from '@/components/community/CommunityChallengesPanel'
import CommunityMembersPanel from '@/components/community/CommunityMembersPanel'
import CommunityNeedsPanel from '@/components/community/CommunityNeedsPanel'
import SponsorshipRequestsTab from '@/components/community/SponsorshipRequestsTab'
import CommunityProfilePanel from '@/components/community/CommunityProfilePanel'

type Community = {
  id: string
  name: string
  description: string
  core_values: string[]
  membership_type: 'open' | 'application' | 'invite'
  member_count: number
}

type UserRole = {
  role: 'founder' | 'admin' | 'validator' | 'member'
  voting_power: number
}

const tabs: Array<{ key: string; label: string; adminOnly?: boolean }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'needs', label: 'Needs' },
  { key: 'sponsorship-requests', label: 'Sponsorship Requests' },
  { key: 'media', label: 'Media' },
  { key: 'polls', label: 'Polls' },
  { key: 'events', label: 'Events' },
  { key: 'challenges', label: 'Challenges' },
  { key: 'members', label: 'Members' },
  { key: 'sponsors', label: 'Sponsors' },
  { key: 'settings', label: 'Settings', adminOnly: true },
]

export default function CommunityTabs({ community }: { community: Community }) {
  const searchParams = useSearchParams()
  const defaultTab = searchParams.get('tab') as 'overview'|'needs'|'sponsorship-requests'|'media'|'polls'|'events'|'challenges'|'members'|'sponsors'|'settings' || 'overview'
  const [active, setActive] = useState<'overview'|'needs'|'sponsorship-requests'|'media'|'polls'|'events'|'challenges'|'members'|'sponsors'|'settings'>(defaultTab)
  const [isMember, setIsMember] = useState<boolean | null>(null)
  const [userRole, setUserRole] = useState<UserRole | null>(null)

  useEffect(() => {
    fetch(`/api/communities/membership-status?communityId=${community.id}`)
      .then(async (res) => {
        if (!res.ok) return { isMember: null }
        return res.json()
      })
      .then((data) => {
        setIsMember(typeof data?.isMember === 'boolean' ? data.isMember : null)
        if (data?.role) {
          setUserRole({ role: data.role as 'founder' | 'admin' | 'validator' | 'member', voting_power: data.voting_power || 1 })
        }
      })
      .catch(() => setIsMember(null))
  }, [community.id])

  return (
    <div className="card p-0">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">{community.name}</h1>
            <p className="text-foreground mb-2">{community.description}</p>
            <div className="flex flex-wrap gap-2">
              {(community.core_values || []).map((cv) => (
                <span key={cv} className="badge-clean-air">{cv}</span>
              ))}
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-foreground mb-2">Members: {community.member_count}</div>
            {userRole && (
              <div className="text-xs text-muted-foreground mb-2">
                Your role: <span className="font-medium capitalize">{userRole.role}</span> • 
                {userRole.voting_power} vote{userRole.voting_power !== 1 ? 's' : ''}
              </div>
            )}
            <JoinCommunityButton communityId={community.id} membershipType={community.membership_type} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 pt-4">
        <div className="flex gap-2 overflow-x-auto">
          {tabs
            .filter(t => !t.adminOnly || (t.adminOnly && (userRole?.role === 'founder' || userRole?.role === 'admin')))
            .map(t => (
              <button
                key={t.key}
                className={`btn ${active===t.key ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setActive(t.key as any)}
              >
                {t.label}
              </button>
            ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {active === 'overview' && (
          <div className="text-sm text-foreground">Welcome to {community.name}. This is the overview tab.</div>
        )}
        {active === 'needs' && <CommunityNeedsPanel communityId={community.id} isMember={!!isMember} userRole={userRole} />}
        {active === 'sponsorship-requests' && <SponsorshipRequestsTab communityId={community.id} userRole={userRole?.role} />}
        {active === 'media' && <CommunityMediaPanel communityId={community.id} />}
        {active === 'polls' && <CommunityPollsPanel communityId={community.id} isMember={!!isMember} userRole={userRole} />}
        {active === 'events' && <CommunityEventsPanel communityId={community.id} isMember={!!isMember} />}
        {active === 'challenges' && <CommunityChallengesPanel communityId={community.id} isMember={!!isMember} />}
        {active === 'members' && <CommunityMembersPanel communityId={community.id} userRole={userRole} />}
        {active === 'sponsors' && <SponsorsPanel communityId={community.id} isMember={!!isMember} />}
        {active === 'settings' && <CommunityProfilePanel communityId={community.id} userRole={userRole} />}
      </div>
    </div>
  )
}

// Panels handle their own empty state and create modals


