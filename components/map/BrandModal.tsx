'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { 
  MapPin, Star, Award, Heart, Phone, Globe, Clock, CheckCircle, 
  Calendar, ExternalLink, Mail, TrendingUp, Users 
} from 'lucide-react'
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

interface BrandModalProps {
  brand: ConsciousBrand
  isOpen: boolean
  onClose: () => void
}

// Core value configuration
const coreValueConfig: Record<CoreValue, { label: string; color: string; bgColor: string }> = {
  clean_air: { label: 'Clean Air', color: '#87CEEB', bgColor: 'rgba(135, 206, 235, 0.1)' },
  clean_water: { label: 'Clean Water', color: '#4682B4', bgColor: 'rgba(70, 130, 180, 0.1)' },
  safe_cities: { label: 'Safe Cities', color: '#9370DB', bgColor: 'rgba(147, 112, 219, 0.1)' },
  zero_waste: { label: 'Zero Waste', color: '#3CB371', bgColor: 'rgba(60, 179, 113, 0.1)' },
  fair_trade: { label: 'Fair Trade', color: '#FFB347', bgColor: 'rgba(255, 179, 71, 0.1)' }
}

export default function BrandModal({ brand, isOpen, onClose }: BrandModalProps) {
  const getCertificationColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'gold': return 'text-yellow-400 border-yellow-400 bg-yellow-400/10'
      case 'silver': return 'text-gray-300 border-gray-300 bg-gray-300/10'
      case 'bronze': return 'text-amber-600 border-amber-600 bg-amber-600/10'
      default: return 'text-teal-400 border-teal-400 bg-teal-400/10'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getApprovedCertifications = () => {
    return brand.certifications.filter(cert => cert.status === 'approved')
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900 border border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white">{brand.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Header Image and Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="h-64 overflow-hidden rounded-lg mb-4">
                <img
                  src={brand.image_url}
                  alt={brand.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.svg'
                  }}
                />
              </div>
            </div>

            <div className="space-y-4">
              {/* Business Type and Rating */}
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-sm">
                  {brand.business_type}
                </Badge>
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                  <span className="text-white font-medium text-lg">{brand.rating}</span>
                </div>
              </div>

              {/* Certification Level */}
              <div className={`inline-flex items-center px-4 py-2 rounded-full border ${getCertificationColor(brand.certification_level)}`}>
                <Award className="h-5 w-5 mr-2" />
                <span className="font-semibold">{brand.certification_level} Certified Business</span>
              </div>

              {/* Description */}
              <p className="text-gray-400 leading-relaxed">
                {brand.description}
              </p>

              {/* Core Values */}
              <div>
                <h4 className="text-sm font-medium text-white mb-2">Core Values</h4>
                <div className="flex flex-wrap gap-2">
                  {brand.core_values.map((value) => {
                    const config = coreValueConfig[value as CoreValue]
                    return (
                      <span
                        key={value}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border"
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
            </div>
          </div>

          {/* Contact Information */}
          <Card className="p-6 glass-effect border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-300">{brand.location.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <span className="text-gray-300">{brand.hours}</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <a 
                    href={`tel:${brand.contact.phone}`}
                    className="text-teal-400 hover:text-teal-300"
                  >
                    {brand.contact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-gray-400" />
                  <a 
                    href={brand.contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-400 hover:text-teal-300"
                  >
                    Visit Website <ExternalLink className="h-3 w-3 inline ml-1" />
                  </a>
                </div>
              </div>
            </div>
          </Card>

          {/* Impact Metrics */}
          <Card className="p-6 glass-effect border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-400" />
              Impact Metrics
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400">
                  ${brand.total_sponsored.toLocaleString()}
                </div>
                <div className="text-sm text-gray-400">Total Sponsored</div>
              </div>
              {Object.entries(brand.impact_metrics).map(([key, value]) => (
                <div key={key} className="text-center">
                  <div className="text-2xl font-bold text-blue-400">{value}</div>
                  <div className="text-sm text-gray-400 capitalize">
                    {key.replace(/_/g, ' ')}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Certifications */}
          <Card className="p-6 glass-effect border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-400" />
              Certifications ({getApprovedCertifications().length})
            </h3>
            <div className="space-y-3">
              {getApprovedCertifications().map((cert, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="flex-1">
                    <h4 className="font-medium text-white">{cert.action}</h4>
                    <p className="text-sm text-gray-400">with {cert.community}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 text-green-400">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Certified</span>
                    </div>
                    <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(cert.date)}
                    </div>
                  </div>
                </div>
              ))}
              
              {brand.certifications.filter(cert => cert.status === 'pending').map((cert, index) => (
                <div key={`pending-${index}`} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="flex-1">
                    <h4 className="font-medium text-white">{cert.action}</h4>
                    <p className="text-sm text-gray-400">with {cert.community}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 text-yellow-400">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm font-medium">Pending</span>
                    </div>
                    <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(cert.date)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end">
            <Button 
              variant="outline"
              onClick={onClose}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Close
            </Button>
            <Button 
              onClick={() => {
                if (brand.contact.website) {
                  window.open(brand.contact.website, '_blank')
                }
              }}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              <Globe className="h-4 w-4 mr-2" />
              Visit Website
            </Button>
            <Button 
              onClick={() => {
                const subject = `Inquiry about ${brand.name}`
                const body = `Hi ${brand.name},\n\nI found you on the Crowd Conscious platform and I'm interested in learning more about your conscious business practices.\n\nBest regards`
                window.open(`mailto:${brand.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_self')
              }}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Mail className="h-4 w-4 mr-2" />
              Contact
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
