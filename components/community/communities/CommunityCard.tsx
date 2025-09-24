'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, MapPin, Calendar, Check } from 'lucide-react'
import { Database, CoreValue } from '@/lib/supabase/types'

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

interface CommunityCardProps {
  community: Community
  isJoined: boolean
  isJoining: boolean
  onJoin: () => void
}

// Core value colors and labels
const coreValueConfig: Record<CoreValue, { label: string; color: string; bgColor: string }> = {
  clean_air: {
    label: 'Clean Air',
    color: '#87CEEB',
    bgColor: 'rgba(135, 206, 235, 0.1)'
  },
  clean_water: {
    label: 'Clean Water',
    color: '#4682B4',
    bgColor: 'rgba(70, 130, 180, 0.1)'
  },
  safe_cities: {
    label: 'Safe Cities',
    color: '#9370DB',
    bgColor: 'rgba(147, 112, 219, 0.1)'
  },
  zero_waste: {
    label: 'Zero Waste',
    color: '#3CB371',
    bgColor: 'rgba(60, 179, 113, 0.1)'
  },
  fair_trade: {
    label: 'Fair Trade',
    color: '#FFB347',
    bgColor: 'rgba(255, 179, 71, 0.1)'
  }
}

export default function CommunityCard({ community, isJoined, isJoining, onJoin }: CommunityCardProps) {
  const creatorName = 'Community Initiative' // Simplified for legacy schema

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <Card className="glass-effect border border-white/10 animate-hover-lift transition-all duration-base overflow-hidden">
      {/* Cover Image */}
      {community.image_url && (
        <div className="h-48 overflow-hidden">
          <img 
            src={community.image_url} 
            alt={community.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-6">
        {/* Header with Logo */}
        <div className="mb-4">
          <div className="flex items-start gap-3 mb-3">
            {/* Community Logo */}
            {community.logo_url ? (
              <img
                src={community.logo_url}
                alt={`${community.name} logo`}
                className="w-12 h-12 rounded-full object-cover border-2 border-white/20 flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 border-2 border-white/20 flex items-center justify-center flex-shrink-0">
                <Users size={20} className="text-primary/70" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-bold text-white mb-1 line-clamp-2">
                {community.name}
              </h3>
            </div>
          </div>
          <p className="text-gray-400 text-sm line-clamp-3 mb-3">
            {community.description || 'No description provided.'}
          </p>
        </div>

        {/* Core Values */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-300 mb-2">Core Values</h4>
          <div className="flex flex-wrap gap-2">
            {community.core_values.map((value) => {
              const config = coreValueConfig[value as CoreValue]
              return (
                <span
                  key={value}
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border"
                  style={{
                    backgroundColor: config.bgColor,
                    borderColor: config.color,
                    color: config.color
                  }}
                >
                  {config.label}
                </span>
              )
            })}
          </div>
        </div>

        {/* Stats and Location */}
        <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{community.member_count} members</span>
          </div>
          {community.location_address && (
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span className="truncate max-w-24">{community.location_address}</span>
            </div>
          )}
        </div>

        {/* Website URL */}
        {community.website_url && (
          <div className="text-sm mb-4">
            <a 
              href={community.website_url.startsWith('http') ? community.website_url : `https://${community.website_url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-400 hover:text-teal-300 underline"
            >
              Visit Website
            </a>
          </div>
        )}

        {/* Membership Type */}
        <div className="flex items-center justify-between text-sm mb-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Membership:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              community.invitation_rules?.type === 'open' 
                ? 'bg-green-500/20 text-green-400' 
                : community.invitation_rules?.type === 'application'
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-purple-500/20 text-purple-400'
            }`}>
              {community.invitation_rules?.type === 'open' ? 'Open' : 
               community.invitation_rules?.type === 'application' ? 'Application' : 'Invite Only'}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div className="text-xs text-gray-400">
            <div className="flex items-center gap-1 mb-1">
              <Calendar className="h-3 w-3" />
              <span>Created {formatDate(community.created_at)}</span>
            </div>
            <div>By {creatorName}</div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            {isJoined ? (
              <>
                <Button 
                  disabled 
                  className="bg-green-600 hover:bg-green-600 text-white flex-1"
                >
                  <Check className="h-4 w-4 mr-2" />
                  Joined
                </Button>
                <Button 
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                  onClick={() => {
                    // TODO: Open community details modal or navigate to community page
                    alert(`Community details for ${community.name} - Coming soon!`)
                  }}
                >
                  View
                </Button>
              </>
            ) : (
              <Button 
                onClick={onJoin}
                disabled={isJoining || community.invitation_rules?.type === 'invite_only'}
                className="bg-teal-600 hover:bg-teal-700 text-white w-full"
              >
                {isJoining ? 'Joining...' : 
                 community.invitation_rules?.type === 'invite_only' ? 'Invite Only' :
                 community.invitation_rules?.type === 'application' ? 'Apply' : 'Join'}
              </Button>
            )}</div>
        </div>
      </div>
    </Card>
  )
}
