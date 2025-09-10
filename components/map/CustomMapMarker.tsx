'use client'

import React from 'react'
import { CORE_VALUES } from '@/constants/coreValues'

interface CustomMapMarkerProps {
  urgencyLevel: 'critical' | 'high' | 'medium' | 'low'
  coreValues?: string[]
  size?: number
}

// Core value color mapping using our vibrant color system
const getCoreValueColor = (coreValues: string[]): string => {
  if (!coreValues || coreValues.length === 0) return '#14B8A6' // Default teal
  
  // Use the primary core value to determine color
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

// Create SVG marker using logo with core value and urgency color coding
export function createCustomMarkerIcon(
  urgencyLevel: string, 
  size: number = 40, 
  coreValues: string[] = []
): string {
  // Priority: Core value color, fallback to urgency color
  const coreValueColor = getCoreValueColor(coreValues)
  
  // Urgency color mapping (used for outline/accent)
  const urgencyColors = {
    critical: '#ef4444', // red-500
    high: '#f97316',     // orange-500
    medium: '#eab308',   // yellow-500
    low: '#22c55e'       // green-500
  }
  
  const fillColor = coreValueColor
  const urgencyColor = urgencyColors[urgencyLevel as keyof typeof urgencyColors] || urgencyColors.low
  
  // SVG with your fingerprint pattern adapted for map marker
  const svgMarker = `
    <svg width="${size}" height="${size * 1.2}" viewBox="0 0 40 48" xmlns="http://www.w3.org/2000/svg">
      <!-- Drop shadow -->
      <ellipse cx="20" cy="46" rx="8" ry="2" fill="rgba(0,0,0,0.2)"/>
      
      <!-- Pin body with gradient -->
      <defs>
        <linearGradient id="pinGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${fillColor};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${fillColor};stop-opacity:0.8" />
        </linearGradient>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.3)"/>
        </filter>
      </defs>
      
      <!-- Pin shape with urgency outline -->
      <path d="M20 4 C28 4 34 10 34 18 C34 26 20 40 20 40 S6 26 6 18 C6 10 12 4 20 4 Z" 
            fill="url(#pinGradient)" 
            stroke="${urgencyLevel === 'critical' || urgencyLevel === 'high' ? urgencyColor : 'white'}" 
            stroke-width="2" 
            filter="url(#shadow)"/>
      
      <!-- Logo container circle -->
      <circle cx="20" cy="18" r="11" fill="white" opacity="0.95" stroke="rgba(0,0,0,0.1)" stroke-width="1"/>
      
      <!-- Crowd Conscious Logo (Fingerprint Pattern) -->
      <g transform="translate(20, 18) scale(0.5)">
        <!-- Enhanced fingerprint ridges based on your actual logo -->
        <path d="M-10,-10 Q-8,-8 -6,-10 Q-4,-12 -2,-10 Q0,-8 2,-10 Q4,-12 6,-10 Q8,-8 10,-10" 
              stroke="${fillColor}" stroke-width="1.2" fill="none" opacity="0.9"/>
        <path d="M-8,-6 Q-6,-4 -4,-6 Q-2,-8 0,-6 Q2,-4 4,-6 Q6,-8 8,-6" 
              stroke="${fillColor}" stroke-width="1.2" fill="none" opacity="0.8"/>
        <path d="M-10,-2 Q-8,0 -6,-2 Q-4,-4 -2,-2 Q0,0 2,-2 Q4,-4 6,-2 Q8,0 10,-2" 
              stroke="${fillColor}" stroke-width="1.2" fill="none" opacity="0.9"/>
        <path d="M-8,2 Q-6,4 -4,2 Q-2,0 0,2 Q2,4 4,2 Q6,0 8,2" 
              stroke="${fillColor}" stroke-width="1.2" fill="none" opacity="0.8"/>
        <path d="M-6,6 Q-4,8 -2,6 Q0,4 2,6 Q4,8 6,6" 
              stroke="${fillColor}" stroke-width="1.2" fill="none" opacity="0.7"/>
        <path d="M-4,10 Q-2,12 0,10 Q2,8 4,10" 
              stroke="${fillColor}" stroke-width="1.2" fill="none" opacity="0.6"/>
        
        <!-- Center identity point -->
        <circle cx="0" cy="0" r="2" fill="${fillColor}" opacity="0.9"/>
        <circle cx="0" cy="0" r="1" fill="white" opacity="0.8"/>
      </g>
      
      <!-- Urgency indicator (pulse for critical/high) -->
      ${urgencyLevel === 'critical' || urgencyLevel === 'high' ? `
        <circle cx="20" cy="18" r="16" fill="none" stroke="${urgencyColor}" stroke-width="2" opacity="0.5">
          <animate attributeName="r" values="16;22;16" dur="2s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite"/>
        </circle>
        <circle cx="20" cy="18" r="13" fill="none" stroke="${urgencyColor}" stroke-width="1" opacity="0.3">
          <animate attributeName="r" values="13;18;13" dur="2s" begin="0.5s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" begin="0.5s" repeatCount="indefinite"/>
        </circle>
      ` : ''}
    </svg>
  `
  
  // Convert SVG to data URL
  return `data:image/svg+xml,${encodeURIComponent(svgMarker)}`
}

// Enhanced marker icon with core value colors
export function createMarkerIconWithCoreValues(
  urgencyLevel: string,
  coreValues: string[] = [],
  size: number = 40
): google.maps.Icon {
  return {
    url: createCustomMarkerIcon(urgencyLevel, size, coreValues),
    scaledSize: new google.maps.Size(size, Math.round(size * 1.2)),
    anchor: new google.maps.Point(size / 2, size * 1.2), // Anchor at bottom point
    origin: new google.maps.Point(0, 0),
  } as google.maps.Icon
}

// Alternative: Use actual logo PNG/SVG file
export function createLogoMarkerIcon(
  urgencyLevel: string,
  coreValues: string[] = [],
  size: number = 40
): google.maps.Icon {
  const coreValueColor = getCoreValueColor(coreValues)
  
  // Create a simple pin with logo overlay
  const svgWithLogo = `
    <svg width="${size}" height="${size * 1.2}" viewBox="0 0 40 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pinGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:${coreValueColor};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${coreValueColor};stop-opacity:0.8" />
        </linearGradient>
        <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.3)"/>
        </filter>
      </defs>
      
      <!-- Pin shape -->
      <path d="M20 4 C28 4 34 10 34 18 C34 26 20 40 20 40 S6 26 6 18 C6 10 12 4 20 4 Z" 
            fill="url(#pinGradient)" 
            stroke="white" 
            stroke-width="2" 
            filter="url(#shadow)"/>
      
      <!-- Logo container -->
      <circle cx="20" cy="18" r="10" fill="white" opacity="0.95"/>
      
      <!-- Logo placeholder - this would be your actual logo SVG content -->
      <image href="/logo.svg" x="12" y="10" width="16" height="16" opacity="0.9"/>
    </svg>
  `
  
  return {
    url: `data:image/svg+xml,${encodeURIComponent(svgWithLogo)}`,
    scaledSize: new google.maps.Size(size, Math.round(size * 1.2)),
    anchor: new google.maps.Point(size / 2, size * 1.2),
    origin: new google.maps.Point(0, 0),
  } as google.maps.Icon
}

// React component for displaying marker info
export default function CustomMapMarker({ urgencyLevel, coreValues = [], size = 40 }: CustomMapMarkerProps) {
  return (
    <div className="relative">
      <img 
        src={createCustomMarkerIcon(urgencyLevel, size, coreValues)}
        alt={`${urgencyLevel} urgency marker with ${coreValues.join(', ')} values`}
        width={size}
        height={size * 1.2}
        className="drop-shadow-lg"
      />
    </div>
  )
}

