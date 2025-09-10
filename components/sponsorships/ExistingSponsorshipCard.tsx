'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Award, TrendingUp, CheckCircle, Clock, ExternalLink } from 'lucide-react'
import { User } from '@supabase/supabase-js'
import { useToast } from '@/hooks/use-toast'

interface ExistingSponsorship {
  id: string
  action_title: string
  community_name: string
  amount: number
  level: string
  status: string
  certification_status: string
  sponsored_date: string
  impact_metrics: Record<string, any>
}

interface ExistingSponsorshipCardProps {
  sponsorship: ExistingSponsorship
  user: User
}

export default function ExistingSponsorshipCard({ sponsorship, user }: ExistingSponsorshipCardProps) {
  const { toast } = useToast()

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-600'
      case 'completed': return 'bg-blue-600'
      case 'pending': return 'bg-yellow-600'
      default: return 'bg-gray-600'
    }
  }

  const getCertificationStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-400'
      case 'pending': return 'text-yellow-400'
      case 'rejected': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getCertificationIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4" />
      case 'pending': return <Clock className="h-4 w-4" />
      default: return <Award className="h-4 w-4" />
    }
  }

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'gold': return 'text-yellow-400 border-yellow-400 bg-yellow-400/10'
      case 'silver': return 'text-gray-300 border-gray-300 bg-gray-300/10'
      case 'bronze': return 'text-amber-600 border-amber-600 bg-amber-600/10'
      default: return 'text-teal-400 border-teal-400 bg-teal-400/10'
    }
  }

  const renderImpactMetrics = () => {
    const metrics = Object.entries(sponsorship.impact_metrics)
    if (metrics.length === 0) return null

    return (
      <div className="grid grid-cols-2 gap-3">
        {metrics.slice(0, 4).map(([key, value]) => (
          <div key={key} className="text-center">
            <div className="text-lg font-bold text-white">{value}</div>
            <div className="text-xs text-gray-400 capitalize">
              {key.replace(/_/g, ' ')}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const handleViewCertificate = () => {
    if (sponsorship.certification_status === 'approved') {
      toast({
        title: "Certificate ready",
        description: "Your conscious business certificate is ready to download and share.",
        variant: "default",
      })
    } else {
      toast({
        title: "Certification pending",
        description: "Your certification is being reviewed by the community and our team.",
        variant: "default",
      })
    }
  }

  const handleViewImpactReport = () => {
    toast({
      title: "Impact report",
      description: "Detailed impact report and community feedback for this sponsorship.",
      variant: "default",
    })
  }

  return (
    <Card className="glass-effect border border-white/10 animate-hover-lift transition-all duration-base overflow-hidden">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-white mb-1 line-clamp-2">
              {sponsorship.action_title}
            </h3>
            <p className="text-sm text-gray-400">{sponsorship.community_name}</p>
          </div>
          <div className="text-right">
            <Badge className={`${getStatusColor(sponsorship.status)} text-white text-xs`}>
              {sponsorship.status.charAt(0).toUpperCase() + sponsorship.status.slice(1)}
            </Badge>
          </div>
        </div>

        {/* Sponsorship Details */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getLevelColor(sponsorship.level)}`}>
              {sponsorship.level} Sponsor
            </span>
            <span className="text-xl font-bold text-green-400">
              ${sponsorship.amount.toLocaleString()}
            </span>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm text-gray-400">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(sponsorship.sponsored_date)}</span>
            </div>
          </div>
        </div>

        {/* Certification Status */}
        <div className="mb-4 p-3 bg-gray-800/50 rounded-lg border border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={getCertificationStatusColor(sponsorship.certification_status)}>
                {getCertificationIcon(sponsorship.certification_status)}
              </div>
              <span className="text-sm font-medium text-white">Certification Status</span>
            </div>
            <span className={`text-sm font-medium ${getCertificationStatusColor(sponsorship.certification_status)}`}>
              {sponsorship.certification_status.charAt(0).toUpperCase() + sponsorship.certification_status.slice(1)}
            </span>
          </div>
          {sponsorship.certification_status === 'approved' && (
            <p className="text-xs text-gray-400 mt-1">
              You're now certified as a conscious business for this action!
            </p>
          )}
          {sponsorship.certification_status === 'pending' && (
            <p className="text-xs text-gray-400 mt-1">
              Community is validating your sponsorship for certification.
            </p>
          )}
        </div>

        {/* Impact Metrics */}
        {Object.keys(sponsorship.impact_metrics).length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-teal-400" />
              <h4 className="text-sm font-medium text-white">Impact Achieved</h4>
            </div>
            {renderImpactMetrics()}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button 
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700 flex-1"
            onClick={handleViewImpactReport}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Impact Report
          </Button>
          
          {sponsorship.certification_status === 'approved' ? (
            <Button 
              className="bg-purple-600 hover:bg-purple-700 text-white flex-1"
              onClick={handleViewCertificate}
            >
              <Award className="h-4 w-4 mr-2" />
              Certificate
            </Button>
          ) : (
            <Button 
              variant="outline"
              className="border-yellow-600 text-yellow-400 hover:bg-yellow-600/10 flex-1"
              onClick={handleViewCertificate}
            >
              <Clock className="h-4 w-4 mr-2" />
              Pending
            </Button>
          )}
        </div>

        {/* Additional Actions */}
        {sponsorship.status === 'active' && (
          <div className="mt-3 pt-3 border-t border-gray-700">
            <Button 
              variant="ghost"
              className="text-teal-400 hover:text-teal-300 w-full"
              onClick={() => {
                toast({
                  title: "Community page",
                  description: "View the community page and current action progress.",
                  variant: "default",
                })
              }}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Community Page
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}
