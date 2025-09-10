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
}

export default function CommunityMapMarkers({ 
  communities, 
  googleMap, 
  isMapLoaded 
}: CommunityMapMarkersProps) {
  const [markers, setMarkers] = React.useState<google.maps.Marker[]>([])
  const [activeInfoWindow, setActiveInfoWindow] = React.useState<google.maps.InfoWindow | null>(null)

  // Create custom marker icon with core value colors and logo
  const createMarkerIcon = (urgencyLevel: string, coreValues: string[] = []): google.maps.Icon => {
    // Get core value color
    const getCoreValueColor = (coreValues: string[]): string => {
      if (!coreValues || coreValues.length === 0) return '#14B8A6' // Default teal
      
      const primaryValue = coreValues[0]?.toLowerCase().replace(/\s+/g, '_')
      
      const coreValueColors = {
        'clean_air': '#14B8A6',     // Primary teal
        'clean_water': '#3B82F6',   // Blue
        'safe_cities': '#F97316',   // Orange accent
        'zero_waste': '#10B981',    // Success green
        'fair_trade': '#8B5CF6',    // Secondary purple
        'sustainability': '#F59E0B', // Warning yellow
        'community': '#EC4899',     // Pink
        'innovation': '#06B6D4'     // Cyan
      }
      
      return coreValueColors[primaryValue as keyof typeof coreValueColors] || '#14B8A6'
    }

    const coreValueColor = getCoreValueColor(coreValues)
    console.log(`Creating SVG marker with color: ${coreValueColor} for values:`, coreValues)
    
    // Create simple SVG marker with logo
    const gradientId = `pinGrad-${Math.random().toString(36).substr(2, 9)}`
    const svgMarker = `
      <svg width="40" height="48" viewBox="0 0 40 48" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style="stop-color:${coreValueColor};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${coreValueColor};stop-opacity:0.8" />
          </linearGradient>
        </defs>
        
        <!-- Drop shadow -->
        <ellipse cx="20" cy="46" rx="8" ry="2" fill="rgba(0,0,0,0.2)"/>
        
        <!-- Pin shape -->
        <path d="M20 4 C28 4 34 10 34 18 C34 26 20 40 20 40 S6 26 6 18 C6 10 12 4 20 4 Z" 
              fill="url(#${gradientId})" 
              stroke="white" 
              stroke-width="2"/>
        
        <!-- Logo container -->
        <circle cx="20" cy="18" r="10" fill="white" opacity="0.95"/>
        
        <!-- Simplified Crowd Conscious Logo (Fingerprint Pattern) -->
        <g transform="translate(20, 18)">
          <!-- Main fingerprint ridges - simplified and scaled for visibility -->
          <ellipse cx="0" cy="-2" rx="7" ry="4" fill="none" stroke="${coreValueColor}" stroke-width="1.5"/>
          <ellipse cx="0" cy="-1" rx="5" ry="3" fill="none" stroke="${coreValueColor}" stroke-width="1"/>
          <ellipse cx="0" cy="0" rx="3" ry="2" fill="none" stroke="${coreValueColor}" stroke-width="1"/>
          <!-- Center dot -->
          <circle cx="0" cy="0" r="1" fill="${coreValueColor}"/>
          <!-- Side ridges for fingerprint pattern -->
          <path d="M -4,-3 Q -6,-1 -4,1" fill="none" stroke="${coreValueColor}" stroke-width="1"/>
          <path d="M 4,-3 Q 6,-1 4,1" fill="none" stroke="${coreValueColor}" stroke-width="1"/>
        </g>
        
        <!-- Urgency indicator -->
        ${urgencyLevel === 'critical' || urgencyLevel === 'high' ? `
          <circle cx="20" cy="18" r="16" fill="none" stroke="${coreValueColor}" stroke-width="2" opacity="0.5">
            <animate attributeName="r" values="16;22;16" dur="2s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite"/>
          </circle>
        ` : ''}
      </svg>
    `
    
    return {
      url: `data:image/svg+xml,${encodeURIComponent(svgMarker)}`,
      scaledSize: new google.maps.Size(40, 48),
      anchor: new google.maps.Point(20, 40), // Bottom point of pin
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

      // Add click listener to show info window
      marker.addListener('click', () => {
        // Close any existing info window
        if (activeInfoWindow) {
          activeInfoWindow.close()
        }

        // Create info window content
        const infoWindow = new google.maps.InfoWindow({
          content: `<div id="community-info-${community.id}"></div>`,
          maxWidth: 350
        })

        // Open info window
        infoWindow.open(googleMap, marker)
        setActiveInfoWindow(infoWindow)

        // Render React component inside info window
        // Note: In a real implementation, you'd use ReactDOM.render or a portal
        // For now, we'll use a simplified HTML version
        const content = `
          <div style="padding: 12px; min-width: 280px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <h3 style="margin: 0; font-weight: 600; color: #111827;">${community.name}</h3>
              ${community.urgency_level === 'critical' || community.urgency_level === 'high' 
                ? '<span style="color: #ef4444;">⚠️</span>' 
                : ''}
            </div>
            
            <p style="margin: 0 0 12px 0; color: #6b7280; font-size: 14px; line-height: 1.4;">
              ${community.description || 'No description available'}
            </p>
            
            <div style="margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #6b7280; margin-bottom: 4px;">
                <span>📍</span>
                <span>${community.location_address}</span>
              </div>
              <div style="display: flex; gap: 16px; font-size: 13px;">
                <span style="color: #111827;">👥 ${community.member_count} members</span>
                <span style="color: #111827;">💰 ${community.total_needs} needs</span>
              </div>
            </div>
            
            ${community.featured_need ? `
              <div style="background: #f9fafb; padding: 8px; border-radius: 6px; margin-bottom: 12px;">
                <div style="font-weight: 500; font-size: 14px; color: #111827; margin-bottom: 4px;">
                  ${community.featured_need.title}
                </div>
                <div style="font-size: 12px; color: #6b7280; margin-bottom: 6px;">
                  ${community.featured_need.category} • ${community.featured_need.priority} priority
                </div>
                <div style="display: flex; justify-between; font-size: 12px; color: #6b7280; margin-bottom: 4px;">
                  <span>$${community.featured_need.current_funding.toLocaleString()}</span>
                  <span>$${community.featured_need.funding_goal.toLocaleString()}</span>
                </div>
                <div style="width: 100%; height: 4px; background: #e5e7eb; border-radius: 2px;">
                  <div style="height: 100%; background: #2563eb; border-radius: 2px; width: ${Math.min((community.featured_need.current_funding / community.featured_need.funding_goal) * 100, 100)}%;"></div>
                </div>
              </div>
            ` : ''}
            
            <div style="display: flex; gap: 8px;">
              <a href="/communities/${community.id}" 
                 style="flex: 1; padding: 6px 12px; background: #f3f4f6; color: #374151; text-decoration: none; border-radius: 4px; font-size: 13px; text-align: center; border: 1px solid #d1d5db;">
                View Community
              </a>
              ${community.featured_need ? `
                <a href="/communities/${community.id}?tab=needs&need=${community.featured_need.id}" 
                   style="flex: 1; padding: 6px 12px; background: #2563eb; color: white; text-decoration: none; border-radius: 4px; font-size: 13px; text-align: center;">
                  💰 Sponsor
                </a>
              ` : ''}
            </div>
            
            ${community.total_needs > 1 ? `
              <div style="text-align: center; margin-top: 8px;">
                <a href="/communities/${community.id}?tab=needs" 
                   style="font-size: 12px; color: #2563eb; text-decoration: none;">
                  +${community.total_needs - 1} more funding opportunities
                </a>
              </div>
            ` : ''}
          </div>
        `
        
        infoWindow.setContent(content)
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
