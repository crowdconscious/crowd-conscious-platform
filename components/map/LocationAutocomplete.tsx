'use client'

import React, { useRef, useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MapPinIcon } from '@heroicons/react/24/outline'

interface LocationData {
  address: string
  latitude: number
  longitude: number
  city?: string
  state?: string
  country?: string
  postalCode?: string
}

interface LocationAutocompleteProps {
  onLocationSelect: (location: LocationData) => void
  placeholder?: string
  label?: string
  required?: boolean
  defaultValue?: string
  className?: string
}

export default function LocationAutocomplete({
  onLocationSelect,
  placeholder = "Enter community location...",
  label = "Community Location",
  required = false,
  defaultValue = "",
  className = ""
}: LocationAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [currentValue, setCurrentValue] = useState(defaultValue)

  useEffect(() => {
    // Load Google Maps API if not already loaded
    const loadGoogleMapsAPI = () => {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
      
      if (!apiKey) {
        console.error('Google Maps API key not found. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env.local file.')
        return
      }

      if (window.google && window.google.maps && window.google.maps.places) {
        initializeAutocomplete()
        return
      }

      // Check if script is already being loaded
      if (document.querySelector('script[src*="maps.googleapis.com"]')) {
        // Script exists, wait for it to load
        const checkGoogle = setInterval(() => {
          if (window.google && window.google.maps && window.google.maps.places) {
            clearInterval(checkGoogle)
            initializeAutocomplete()
          }
        }, 100)
        return
      }

      // Load the script
      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
      script.async = true
      script.defer = true
      
      script.onload = () => {
        initializeAutocomplete()
      }
      
      script.onerror = () => {
        console.error('Failed to load Google Maps API')
      }

      document.head.appendChild(script)
    }

    const initializeAutocomplete = () => {
      if (!inputRef.current) return

      try {
        const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
          types: ['geocode'], // Only return geographic locations
          fields: ['formatted_address', 'geometry', 'address_components', 'place_id']
        })

        // Apply dark mode styling to the container after initialization
        setTimeout(() => {
          const pacContainers = document.querySelectorAll('.pac-container')
          pacContainers.forEach(container => {
            if (container instanceof HTMLElement) {
              container.style.zIndex = '9999'
              // Force our custom styles
              container.classList.add('pac-container-custom')
            }
          })
        }, 100)

        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace()
          
          if (!place.geometry || !place.geometry.location) {
            console.error('No location data found for selected place')
            return
          }

          // Extract address components
          const addressComponents = place.address_components || []
          let city = '', state = '', country = '', postalCode = ''

          addressComponents.forEach(component => {
            const types = component.types
            if (types.includes('locality')) {
              city = component.long_name
            } else if (types.includes('administrative_area_level_1')) {
              state = component.short_name
            } else if (types.includes('country')) {
              country = component.long_name
            } else if (types.includes('postal_code')) {
              postalCode = component.long_name
            }
          })

          const locationData: LocationData = {
            address: place.formatted_address || '',
            latitude: place.geometry.location.lat(),
            longitude: place.geometry.location.lng(),
            city,
            state,
            country,
            postalCode
          }

          setCurrentValue(locationData.address)
          onLocationSelect(locationData)
        })

        autocompleteRef.current = autocomplete
        setIsLoaded(true)
      } catch (error) {
        console.error('Error initializing Google Places Autocomplete:', error)
      }
    }

    loadGoogleMapsAPI()

    return () => {
      // Cleanup
      if (autocompleteRef.current) {
        google.maps.event.clearInstanceListeners(autocompleteRef.current)
      }
    }
  }, [onLocationSelect])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentValue(e.target.value)
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <Label htmlFor="location-input" className="text-sm font-medium">
          <div className="flex items-center gap-2">
            <MapPinIcon className="h-4 w-4" />
            {label}
            {required && <span className="text-red-500">*</span>}
          </div>
        </Label>
      )}
      
      <div className="relative">
        <Input
          ref={inputRef}
          id="location-input"
          type="text"
          placeholder={isLoaded ? placeholder : "Loading location services..."}
          value={currentValue}
          onChange={handleInputChange}
          required={required}
          disabled={!isLoaded}
          className={`pl-10 ${!isLoaded ? 'opacity-50' : ''}`}
        />
        
        <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        
        {!isLoaded && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>
      
      <p className="text-xs text-gray-500">
        Start typing to search for your community's location. Select from the dropdown for accurate coordinates.
      </p>
    </div>
  )
}

