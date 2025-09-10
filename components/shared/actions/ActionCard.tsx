'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Calendar, MapPin, Users, Target, Clock, BarChart3, Check } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { CoreValue } from '@/lib/supabase/types'

interface Action {
  id: string
  title: string
  description: string
  type: 'event' | 'challenge' | 'poll'
  status: string
  community_id: string
  community_name: string
  core_values: string[]
  start_date?: string
  end_date?: string
  location?: string
  participants_count: number
  target_participants?: number
  poll_options?: Array<{ option: string; votes: number }>
  created_at: string
}

interface ActionCardProps {
  action: Action
  user: User
}

// Core value configuration (same as CommunityCard)
const coreValueConfig: Record<CoreValue, { label: string; color: string; bgColor: string }> = {
  clean_air: { label: 'Clean Air', color: '#87CEEB', bgColor: 'rgba(135, 206, 235, 0.1)' },
  clean_water: { label: 'Clean Water', color: '#4682B4', bgColor: 'rgba(70, 130, 180, 0.1)' },
  safe_cities: { label: 'Safe Cities', color: '#9370DB', bgColor: 'rgba(147, 112, 219, 0.1)' },
  zero_waste: { label: 'Zero Waste', color: '#3CB371', bgColor: 'rgba(60, 179, 113, 0.1)' },
  fair_trade: { label: 'Fair Trade', color: '#FFB347', bgColor: 'rgba(255, 179, 71, 0.1)' }
}

export default function ActionCard({ action, user }: ActionCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  const formatDateOnly = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getTimeRemaining = (endDate: string) => {
    const now = new Date()
    const end = new Date(endDate)
    const diff = end.getTime() - now.getTime()
    
    if (diff <= 0) return 'Ended'
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    
    if (days > 0) return `${days}d ${hours}h left`
    return `${hours}h left`
  }

  const getActionIcon = () => {
    switch (action.type) {
      case 'event': return <Calendar className="h-5 w-5" />
      case 'challenge': return <Target className="h-5 w-5" />
      case 'poll': return <BarChart3 className="h-5 w-5" />
    }
  }

  const getActionColor = () => {
    switch (action.type) {
      case 'event': return 'btn-primary'
      case 'challenge': return 'btn-success'
      case 'poll': return 'btn-secondary'
    }
  }

  const getParticipationProgress = () => {
    if (!action.target_participants) return null
    return (action.participants_count / action.target_participants) * 100
  }

  const getPollWinner = () => {
    if (!action.poll_options) return null
    return action.poll_options.reduce((prev, current) => 
      (prev.votes > current.votes) ? prev : current
    )
  }

  const getTotalVotes = () => {
    if (!action.poll_options) return 0
    return action.poll_options.reduce((total, option) => total + option.votes, 0)
  }

  return (
    <Card className="glass-effect border border-white/10 animate-hover-lift transition-all duration-base overflow-hidden">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${action.type === 'event' ? 'bg-primary/20 text-primary' : action.type === 'challenge' ? 'bg-success/20 text-success' : 'bg-secondary/20 text-secondary'}`}>
              {getActionIcon()}
            </div>
            <div>
              <Badge variant="secondary" className="text-xs mb-1">
                {action.type.charAt(0).toUpperCase() + action.type.slice(1)}
              </Badge>
              <p className="text-xs text-gray-400">{action.community_name}</p>
            </div>
          </div>
          {action.end_date && (
            <div className="text-right">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="h-3 w-3" />
                {getTimeRemaining(action.end_date)}
              </div>
            </div>
          )}
        </div>

        {/* Title and Description */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
            {action.title}
          </h3>
          <p className="text-gray-400 text-sm line-clamp-3">
            {action.description}
          </p>
        </div>

        {/* Core Values */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {action.core_values.slice(0, 3).map((value) => {
              const config = coreValueConfig[value as CoreValue]
              return (
                <span
                  key={value}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border"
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
            {action.core_values.length > 3 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border border-gray-600 text-gray-400">
                +{action.core_values.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Type-specific content */}
        {action.type === 'event' && (
          <div className="space-y-2 mb-4">
            {action.start_date && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(action.start_date)}</span>
              </div>
            )}
            {action.location && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <MapPin className="h-4 w-4" />
                <span className="line-clamp-1">{action.location}</span>
              </div>
            )}
          </div>
        )}

        {action.type === 'challenge' && action.end_date && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
              <span>Progress</span>
              <span>Ends {formatDateOnly(action.end_date)}</span>
            </div>
          </div>
        )}

        {action.type === 'poll' && action.poll_options && (
          <div className="mb-4">
            <div className="text-sm text-gray-400 mb-2">Current results:</div>
            <div className="space-y-1">
              {action.poll_options.slice(0, 2).map((option, index) => {
                const percentage = getTotalVotes() > 0 ? (option.votes / getTotalVotes()) * 100 : 0
                const isWinning = option === getPollWinner()
                return (
                  <div key={index} className="flex items-center justify-between text-xs">
                    <span className={`${isWinning ? 'text-white font-medium' : 'text-gray-400'} line-clamp-1 flex-1`}>
                      {option.option}
                    </span>
                    <span className={isWinning ? 'text-white font-medium' : 'text-gray-400'}>
                      {option.votes} ({Math.round(percentage)}%)
                    </span>
                  </div>
                )
              })}
              {action.poll_options.length > 2 && (
                <div className="text-xs text-gray-500">
                  +{action.poll_options.length - 2} more options
                </div>
              )}
            </div>
          </div>
        )}

        {/* Participation Stats */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <div className="flex items-center gap-1 text-gray-400">
              <Users className="h-4 w-4" />
              <span>
                {action.participants_count} {action.type === 'poll' ? 'votes' : 'participants'}
              </span>
            </div>
            {action.target_participants && action.type !== 'poll' && (
              <span className="text-gray-400">Goal: {action.target_participants}</span>
            )}
          </div>
          {action.target_participants && action.type !== 'poll' && (
            <Progress 
              value={getParticipationProgress() || 0} 
              className="h-2"
            />
          )}
        </div>

        {/* Action Button */}
        <div className="flex gap-2">
          <button
            className={`${getActionColor()} flex-1`}
            onClick={async () => {
              try {
                const response = await fetch(`/api/actions/${action.id}/participate`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    participation_type: 'participant',
                    response_data: {}
                  })
                })

                if (response.ok) {
                  alert(`Successfully joined ${action.type}: ${action.title}!`)
                  // TODO: Refresh the data or update the UI
                } else {
                  const error = await response.json()
                  alert(`Error: ${error.error}`)
                }
              } catch (error) {
                alert('Failed to join action. Please try again.')
              }
            }}
          >
            {action.type === 'event' && 'Attend Event'}
            {action.type === 'challenge' && 'Join Challenge'}
            {action.type === 'poll' && 'Vote Now'}
          </button>
          <button 
            className="btn btn-outline"
            onClick={() => {
              // Navigate to action details page
              window.location.href = `/actions/${action.id}`
            }}
          >
            Details
          </button>
        </div>
      </div>
    </Card>
  )
}
