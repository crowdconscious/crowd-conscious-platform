'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, Star, Award, Heart, Phone, Globe, Clock, CheckCircle } from 'lucide-react'
import { CoreValue } from '@/lib/supabase/types'

interface ConsciousBrand {
  id: string
  name: string
  business_type: string
  description: string
  location: {
    address: string
    latitude: number
    longitude: number
  }
  certification_level: string
  certifications: Array<{
    action: string
    community: string
    date: string
    status: string
  }>
  total_sponsored: number
  impact_metrics: Record<string, any>
  core_values: string[]
  contact: {
    website: string
    phone: string
    email: string
  }
  rating: number
  hours: string
  image_url: string
}

interface BrandCardProps {
  brand: ConsciousBrand
  onSelect: (brand: ConsciousBrand) => void
}

// Core value configuration
const coreValueConfig: Record<CoreValue, { label: string; color: string; bgColor: string }> = {
  clean_air: { label: 'Clean Air', color: '#87CEEB', bgColor: 'rgba(135, 206, 235, 0.1)' },
  clean_water: { label: 'Clean Water', color: '#4682B4', bgColor: 'rgba(70, 130, 180, 0.1)' },
  safe_cities: { label: 'Safe Cities', color: '#9370DB', bgColor: 'rgba(147, 112, 219, 0.1)' },
  zero_waste: { label: 'Zero Waste', color: '#3CB371', bgColor: 'rgba(60, 179, 113, 0.1)' },
  fair_trade: { label: 'Fair Trade', color: '#FFB347', bgColor: 'rgba(255, 179, 71, 0.1)' }
}

export default function BrandCard({ brand, onSelect }: BrandCardProps) {
  const getCertificationColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'gold': return 'text-yellow-400 border-yellow-400 bg-yellow-400/10'
      case 'silver': return 'text-gray-300 border-gray-300 bg-gray-300/10'
      case 'bronze': return 'text-amber-600 border-amber-600 bg-amber-600/10'
      default: return 'text-teal-400 border-teal-400 bg-teal-400/10'
    }
  }

  const getApprovedCertifications = () => {
    return brand.certifications.filter(cert => cert.status === 'approved').length
  }

  return (
    <Card className="glass-effect border border-white/10 animate-hover-lift transition-all duration-base overflow-hidden">
      {/* Header Image */}
      <div className="h-48 overflow-hidden">
        <img
          src={brand.image_url}
          alt={brand.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = '/placeholder.svg'
          }}
        />
      </div>

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white mb-1 line-clamp-1">
              {brand.name}
            </h3>
            <p className="text-sm text-gray-400">{brand.business_type}</p>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
            <span className="text-white font-medium">{brand.rating}</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-gray-400 text-sm line-clamp-2 mb-4">
          {brand.description}
        </p>

        {/* Certification Badge */}
        <div className="flex items-center justify-between mb-4">
          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCertificationColor(brand.certification_level)}`}>
            <Award className="h-3 w-3 inline mr-1" />
            {brand.certification_level} Certified
          </span>
          <div className="flex items-center gap-1 text-sm text-gray-400">
            <CheckCircle className="h-4 w-4" />
            <span>{getApprovedCertifications()} certifications</span>
          </div>
        </div>

        {/* Core Values */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {brand.core_values.slice(0, 3).map((value) => {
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
            {brand.core_values.length > 3 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border border-gray-600 text-gray-400">
                +{brand.core_values.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <MapPin className="h-4 w-4" />
          <span className="line-clamp-1">{brand.location.address}</span>
        </div>

        {/* Impact Metrics */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="text-center">
            <div className="text-lg font-bold text-green-400">
              ${brand.total_sponsored.toLocaleString()}
            </div>
            <div className="text-xs text-gray-400">Sponsored</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-400">
              {Object.values(brand.impact_metrics)[0] || 'N/A'}
            </div>
            <div className="text-xs text-gray-400">
              {Object.keys(brand.impact_metrics)[0]?.replace(/_/g, ' ') || 'Impact'}
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock className="h-4 w-4" />
            <span className="line-clamp-1">{brand.hours}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button 
            variant="outline"
            className="border-gray-600 text-gray-300 hover:bg-gray-700 flex-1"
            onClick={() => onSelect(brand)}
          >
            View Details
          </Button>
          <Button 
            className="bg-teal-600 hover:bg-teal-700 text-white"
            onClick={() => {
              if (brand.contact.website) {
                window.open(brand.contact.website, '_blank')
              }
            }}
          >
            <Globe className="h-4 w-4" />
          </Button>
          <Button 
            variant="outline"
            className="border-green-600 text-green-400 hover:bg-green-600/10"
            onClick={() => {
              if (brand.contact.phone) {
                window.open(`tel:${brand.contact.phone}`, '_self')
              }
            }}
          >
            <Phone className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}
