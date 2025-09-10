'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Calendar, MapPin, Users, Target, Clock, DollarSign, Star, CheckCircle } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { CoreValue } from '@/lib/supabase/types'
import { useToast } from '@/hooks/use-toast'

interface SponsorshipOpportunity {
  id: string
  action_id: string
  action_title: string
  action_description: string
  action_type: string
  community_id: string
  community_name: string
  location: string
  funding_needed: number
  funding_raised: number
  participants_expected: number
  core_values: string[]
  sponsorship_levels: Array<{
    name: string
    amount: number
    benefits: string[]
  }>
  deadline: string
  created_at: string
}

interface SponsorshipOpportunityCardProps {
  opportunity: SponsorshipOpportunity
  user: User
}

// Core value configuration
const coreValueConfig: Record<CoreValue, { label: string; color: string; bgColor: string }> = {
  clean_air: { label: 'Clean Air', color: '#87CEEB', bgColor: 'rgba(135, 206, 235, 0.1)' },
  clean_water: { label: 'Clean Water', color: '#4682B4', bgColor: 'rgba(70, 130, 180, 0.1)' },
  safe_cities: { label: 'Safe Cities', color: '#9370DB', bgColor: 'rgba(147, 112, 219, 0.1)' },
  zero_waste: { label: 'Zero Waste', color: '#3CB371', bgColor: 'rgba(60, 179, 113, 0.1)' },
  fair_trade: { label: 'Fair Trade', color: '#FFB347', bgColor: 'rgba(255, 179, 71, 0.1)' }
}

export default function SponsorshipOpportunityCard({ opportunity, user }: SponsorshipOpportunityCardProps) {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)
  const [isSponsoring, setIsSponsoring] = useState(false)
  const { toast } = useToast()

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getTimeRemaining = (deadline: string) => {
    const now = new Date()
    const end = new Date(deadline)
    const diff = end.getTime() - now.getTime()
    
    if (diff <= 0) return 'Deadline passed'
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    if (days > 0) return `${days} days left`
    
    const hours = Math.floor(diff / (1000 * 60 * 60))
    return `${hours} hours left`
  }

  const getFundingProgress = () => {
    return (opportunity.funding_raised / opportunity.funding_needed) * 100
  }

  const getActionTypeIcon = () => {
    switch (opportunity.action_type) {
      case 'event': return <Calendar className="h-4 w-4" />
      case 'challenge': return <Target className="h-4 w-4" />
      case 'campaign': return <Users className="h-4 w-4" />
      default: return <Star className="h-4 w-4" />
    }
  }

  const getActionTypeColor = () => {
    switch (opportunity.action_type) {
      case 'event': return 'bg-blue-600'
      case 'challenge': return 'bg-green-600'
      case 'campaign': return 'bg-purple-600'
      default: return 'bg-gray-600'
    }
  }

  const handleSponsor = async (levelIndex: number) => {
    setIsSponsoring(true)
    const level = opportunity.sponsorship_levels[levelIndex]

    try {
      // TODO: Implement actual sponsorship creation
      // This would include:
      // 1. Payment processing (15% platform fee)
      // 2. Create sponsorship record in database
      // 3. Notify community
      // 4. Start certification process

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000))

      toast({
        title: "Sponsorship submitted! 🎉",
        description: `Your ${level.name} sponsorship of $${level.amount} for "${opportunity.action_title}" is being processed. The community will be notified and your certification process will begin.`,
        variant: "default",
      })

      // Reset state
      setSelectedLevel(null)

    } catch (error) {
      console.error('Error creating sponsorship:', error)
      toast({
        title: "Sponsorship failed",
        description: "There was an error processing your sponsorship. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSponsoring(false)
    }
  }

  return (
    <Card className="glass-effect border border-white/10 animate-hover-lift transition-all duration-base overflow-hidden">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${getActionTypeColor()}`}>
              {getActionTypeIcon()}
            </div>
            <div>
              <Badge variant="secondary" className="text-xs mb-1">
                {opportunity.action_type.charAt(0).toUpperCase() + opportunity.action_type.slice(1)}
              </Badge>
              <p className="text-xs text-gray-400">{opportunity.community_name}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-xs text-orange-400">
              <Clock className="h-3 w-3" />
              {getTimeRemaining(opportunity.deadline)}
            </div>
          </div>
        </div>

        {/* Title and Description */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">
            {opportunity.action_title}
          </h3>
          <p className="text-gray-400 text-sm line-clamp-3">
            {opportunity.action_description}
          </p>
        </div>

        {/* Core Values */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {opportunity.core_values.slice(0, 3).map((value) => {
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
            {opportunity.core_values.length > 3 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border border-gray-600 text-gray-400">
                +{opportunity.core_values.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Location and Participants */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <MapPin className="h-4 w-4" />
            <span className="line-clamp-1">{opportunity.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Users className="h-4 w-4" />
            <span>{opportunity.participants_expected} expected participants</span>
          </div>
        </div>

        {/* Funding Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-400">Funding Progress</span>
            <span className="text-white font-medium">
              ${opportunity.funding_raised.toLocaleString()} / ${opportunity.funding_needed.toLocaleString()}
            </span>
          </div>
          <Progress value={getFundingProgress()} className="h-2" />
          <div className="text-xs text-gray-400 mt-1">
            {Math.round(getFundingProgress())}% funded
          </div>
        </div>

        {/* Sponsorship Levels */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-white mb-3">Sponsorship Levels</h4>
          <div className="space-y-2">
            {opportunity.sponsorship_levels.map((level, index) => (
              <div
                key={index}
                className={`border rounded-lg p-3 cursor-pointer transition-all ${
                  selectedLevel === index
                    ? 'border-teal-500 bg-teal-500/10'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
                onClick={() => setSelectedLevel(selectedLevel === index ? null : index)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-white">{level.name}</span>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-green-400" />
                    <span className="text-green-400 font-bold">${level.amount.toLocaleString()}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  {level.benefits.slice(0, 2).map((benefit, benefitIndex) => (
                    <div key={benefitIndex} className="flex items-center gap-2 text-xs text-gray-400">
                      <CheckCircle className="h-3 w-3 text-green-400" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                  {level.benefits.length > 2 && (
                    <div className="text-xs text-gray-500">
                      +{level.benefits.length - 2} more benefits
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button 
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700 flex-1"
            onClick={() => {
              toast({
                title: "Coming soon",
                description: "Detailed sponsorship information and impact projections.",
                variant: "default",
              })
            }}
          >
            View Details
          </Button>
          {selectedLevel !== null && (
            <Button 
              className="bg-teal-600 hover:bg-teal-700 text-white flex-1"
              onClick={() => handleSponsor(selectedLevel)}
              disabled={isSponsoring}
            >
              {isSponsoring ? 'Processing...' : `Sponsor ${opportunity.sponsorship_levels[selectedLevel].name}`}
            </Button>
          )}
        </div>

        {/* Platform Fee Notice */}
        {selectedLevel !== null && (
          <div className="mt-3 p-3 bg-gray-800/50 rounded-lg border border-gray-700">
            <div className="text-xs text-gray-400">
              <div className="flex justify-between">
                <span>Sponsorship Amount:</span>
                <span>${opportunity.sponsorship_levels[selectedLevel].amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Fee (15%):</span>
                <span>${Math.round(opportunity.sponsorship_levels[selectedLevel].amount * 0.15).toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-medium text-white border-t border-gray-600 pt-1 mt-1">
                <span>Total:</span>
                <span>${Math.round(opportunity.sponsorship_levels[selectedLevel].amount * 1.15).toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
