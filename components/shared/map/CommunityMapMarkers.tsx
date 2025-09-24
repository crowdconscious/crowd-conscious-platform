'use client'

import React from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  MapPinIcon, 
  UsersIcon, 
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline'
import Link from 'next/link'
import { createMarkerIconWithCoreValues, createLogoMarkerIcon } from './CustomMapMarker'

export type CommunityMapData = {
  id: string
  name: string
  description: string
  core_values: string[]
  location_address: string
  latitude: number
  longitude: number
  member_count: number
  logo_url: string | null
  total_needs: number
  total_funding_goal: number
  total_current_funding: number
  funding_progress: number
  urgency_level: 'critical' | 'high' | 'medium' | 'low'
  featured_need: {
    id: string
    title: string
    category: string
    funding_goal: number
    current_funding: number
    priority: string
    deadline: string
  } | null
  needs: Array<{
    id: string
    title: string
    description: string
    category: string
    funding_goal: number
    current_funding: number
    priority: string
    status: string
    deadline: string
  }>
}

// Marker colors based on urgency level
export const getMarkerColor = (urgencyLevel: string): string => {
  switch (urgencyLevel) {
    case 'critical': return '#ef4444' // red-500
    case 'high': return '#f97316' // orange-500
    case 'medium': return '#eab308' // yellow-500
    case 'low': return '#22c55e' // green-500
    default: return '#6b7280' // gray-500
  }
}

// Priority badge colors
const priorityColors = {
  critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  low: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
}

// Core value badge colors using our vibrant color system
const coreValueColors: Record<string, string> = {
  "Clean Air": "badge-clean-air",
  "Clean Water": "badge-clean-water", 
  "Safe Cities": "badge-safe-cities",
  "Zero Waste": "badge-zero-waste",
  "Fair Trade": "badge-fair-trade",
  "Sustainability": "badge-warning",
  "Community": "badge-secondary",
  "Innovation": "badge-primary"
}

interface CommunityMarkerInfoWindowProps {
  community: CommunityMapData
}

export function CommunityMarkerInfoWindow({ community }: CommunityMarkerInfoWindowProps) {
  const urgencyIcon = community.urgency_level === 'critical' || community.urgency_level === 'high' 
    ? <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />
    : null

  return (
    <Card className="w-80 max-w-sm">
      <div className="p-4 space-y-3">
        {/* Community Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-lg text-high-contrast">{community.name}</h3>
              {urgencyIcon}
            </div>
            <p className="text-sm text-medium-contrast line-clamp-2">{community.description}</p>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-center gap-2 text-sm text-medium-contrast">
          <MapPinIcon className="h-4 w-4 flex-shrink-0" />
          <span className="truncate">{community.location_address}</span>
        </div>

        {/* Community Stats */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1">
            <UsersIcon className="h-4 w-4 text-medium-contrast" />
            <span className="text-high-contrast">{community.member_count} members</span>
          </div>
          <div className="flex items-center gap-1">
            <CurrencyDollarIcon className="h-4 w-4 text-medium-contrast" />
            <span className="text-high-contrast">{community.total_needs} needs</span>
          </div>
        </div>

        {/* Core Values */}
        <div className="flex flex-wrap gap-1">
          {community.core_values.slice(0, 3).map((value) => (
            <span 
              key={value} 
              className={`badge ${coreValueColors[value] || "badge-primary"}`}
            >
              {value}
            </span>
          ))}
          {community.core_values.length > 3 && (
            <Badge variant="outline">+{community.core_values.length - 3}</Badge>
          )}
        </div>

        {/* Featured Need */}
        {community.featured_need && (
          <div className="card p-3 bg-muted">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm text-high-contrast truncate">
                  {community.featured_need.title}
                </h4>
                <div className="text-xs text-medium-contrast capitalize">
                  {community.featured_need.category}
                </div>
              </div>
              <Badge 
                className={`text-xs ${priorityColors[community.featured_need.priority as keyof typeof priorityColors] || priorityColors.low}`}
              >
                {community.featured_need.priority}
              </Badge>
            </div>

            {/* Funding Progress */}
            <div className="mt-2">
              <div className="flex justify-between text-xs text-medium-contrast mb-1">
                <span>${community.featured_need.current_funding.toLocaleString()}</span>
                <span>${community.featured_need.funding_goal.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                <div 
                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" 
                  style={{ 
                    width: `${Math.min((community.featured_need.current_funding / community.featured_need.funding_goal) * 100, 100)}%` 
                  }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/communities/${community.id}`}>
              <span>View Community</span>
              <ArrowTopRightOnSquareIcon className="h-3 w-3 ml-1" />
            </Link>
          </Button>
          
          {community.featured_need && (
            <Button asChild size="sm" className="flex-1">
              <Link href={`/communities/${community.id}?tab=needs&need=${community.featured_need.id}`}>
                <CurrencyDollarIcon className="h-3 w-3 mr-1" />
                <span>Sponsor</span>
              </Link>
            </Button>
          )}
        </div>

        {/* Additional Needs Indicator */}
        {community.total_needs > 1 && (
          <div className="text-center pt-1">
            <Link 
              href={`/communities/${community.id}?tab=needs`}
              className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            >
              +{community.total_needs - 1} more funding opportunities
            </Link>
          </div>
        )}
      </div>
    </Card>
  )
}

interface CommunityMapMarkersProps {
  communities: CommunityMapData[]
  googleMap: google.maps.Map | null
  isMapLoaded: boolean
  onCommunitySelect?: (community: CommunityMapData) => void
}

export default function CommunityMapMarkers({ 
  communities, 
  googleMap, 
  isMapLoaded,
  onCommunitySelect
}: CommunityMapMarkersProps) {
  const [markers, setMarkers] = React.useState<google.maps.Marker[]>([])
  const [activeInfoWindow, setActiveInfoWindow] = React.useState<google.maps.InfoWindow | null>(null)

  // Create custom fingerprint marker icon with core value colors
  const createMarkerIcon = (urgencyLevel: string, coreValues: string[] = []): google.maps.Icon => {
    // Get core value color - primarily green tones to match brand
    const getCoreValueColor = (coreValues: string[]): string => {
      if (!coreValues || coreValues.length === 0) return '#16a34a' // Default green (green-600)
      
      const primaryValue = coreValues[0]?.toLowerCase().replace(/\s+/g, '_')
      
      const coreValueColors = {
        'clean_air': '#10b981',     // Green-500
        'clean_water': '#0891b2',   // Cyan-600
        'safe_cities': '#16a34a',   // Green-600
        'zero_waste': '#15803d',    // Green-700
        'fair_trade': '#059669',    // Emerald-600
        'sustainability': '#166534', // Green-800
        'community': '#22c55e',     // Green-500
        'innovation': '#14b8a6'     // Teal-500
      }
      
      return coreValueColors[primaryValue as keyof typeof coreValueColors] || '#16a34a'
    }

    const coreValueColor = getCoreValueColor(coreValues)
    console.log(`Creating simple green marker with color: ${coreValueColor} for values:`, coreValues)
    
    // Create a simple, clean green pin marker
    const svgMarker = `
      <svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="drop-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.3"/>
          </filter>
        </defs>
        
        <!-- Simple pin shape -->
        <path d="M16 4 C22 4 27 9 27 16 C27 23 16 36 16 36 S5 23 5 16 C5 9 10 4 16 4 Z" 
              fill="${coreValueColor}" 
              stroke="white" 
              stroke-width="2"
              filter="url(#drop-shadow)"/>
        
        <!-- Inner circle -->
        <circle cx="16" cy="16" r="6" fill="white" opacity="0.9"/>
        
        <!-- Center dot -->
        <circle cx="16" cy="16" r="3" fill="${coreValueColor}"/>
        
        <!-- Urgency indicator -->
        ${urgencyLevel === 'critical' || urgencyLevel === 'high' ? `
          <circle cx="16" cy="16" r="14" fill="none" stroke="${coreValueColor}" stroke-width="2" opacity="0.6">
            <animate attributeName="r" values="14;20;14" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite"/>
          </circle>
        ` : ''}
      </svg>
    `
    
    return {
      url: `data:image/svg+xml,${encodeURIComponent(svgMarker)}`,
      scaledSize: new google.maps.Size(32, 40),
      anchor: new google.maps.Point(16, 36), // Bottom point of pin
      origin: new google.maps.Point(0, 0),
    } as google.maps.Icon
  }

  // Create markers when map and communities are available
  React.useEffect(() => {
    if (!isMapLoaded || !googleMap || !window.google) return

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null))
    setMarkers([])

    const newMarkers: google.maps.Marker[] = []

    communities.forEach(community => {
      if (!community.latitude || !community.longitude) return

      const markerIcon = createMarkerIcon(community.urgency_level, community.core_values)
      console.log(`Creating marker for ${community.name}:`, {
        position: { lat: community.latitude, lng: community.longitude },
        urgencyLevel: community.urgency_level,
        coreValues: community.core_values,
        iconUrl: markerIcon.url.substring(0, 200) + '...',
        icon: markerIcon
      })

      const marker = new google.maps.Marker({
        position: { lat: community.latitude, lng: community.longitude },
        map: googleMap,
        title: `${community.name} - ${community.core_values.join(', ')}`,
        icon: markerIcon,
        optimized: false, // Better for custom icons
        zIndex: 1000 // Ensure markers are on top
      })
      
      // Force marker refresh
      marker.setIcon(markerIcon)

      // Add click listener to show community info below map
      marker.addListener('click', () => {
        console.log('📍 Marker clicked for community:', community.name)
        
        // Close any existing info window
        if (activeInfoWindow) {
          activeInfoWindow.close()
          setActiveInfoWindow(null)
        }

        // Call the community selection callback to show info below map
        if (onCommunitySelect) {
          onCommunitySelect(community)
        }

        // Still show a simple info window on the map for immediate context
        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; text-align: center; min-width: 120px;">
              <h4 style="margin: 0 0 4px 0; font-weight: 600; color: #111827; font-size: 14px;">${community.name}</h4>
              <p style="color: #6b7280; margin: 0; font-size: 12px;">Click for details below ↓</p>
            </div>
          `,
          maxWidth: 200
        })

        // Open info window
        infoWindow.open(googleMap, marker)
        setActiveInfoWindow(infoWindow)
      })

      newMarkers.push(marker)
    })

    setMarkers(newMarkers)

    // Auto-fit map bounds to show all markers
    if (newMarkers.length > 0) {
      const bounds = new google.maps.LatLngBounds()
      newMarkers.forEach(marker => {
        const position = marker.getPosition()
        if (position) bounds.extend(position)
      })
      googleMap.fitBounds(bounds)
      
      // Ensure minimum zoom level for single markers
      if (newMarkers.length === 1) {
        googleMap.setZoom(Math.max(googleMap.getZoom() || 10, 10))
      }
    }

  }, [isMapLoaded, googleMap, communities, activeInfoWindow])

  // Cleanup markers on unmount
  React.useEffect(() => {
    return () => {
      markers.forEach(marker => marker.setMap(null))
      if (activeInfoWindow) {
        activeInfoWindow.close()
      }
    }
  }, [markers, activeInfoWindow])

  // This component doesn't render anything directly
  // It manages Google Maps markers imperatively
  return null
}
