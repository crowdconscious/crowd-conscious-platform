'use client'

import { useState, useEffect, useRef } from 'react'
import { User } from '@supabase/supabase-js'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, Filter, MapPin, Star, Award, Heart, Phone, Globe, Clock } from 'lucide-react'
import BrandCard from './BrandCard'
import BrandModal from './BrandModal'
import { useToast } from '@/hooks/use-toast'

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

interface MapClientProps {
  brands: ConsciousBrand[]
  user: User
}

export default function MapClient({ brands, user }: MapClientProps) {
  const [activeTab, setActiveTab] = useState<'map' | 'list'>('map')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBrand, setSelectedBrand] = useState<ConsciousBrand | null>(null)
  const [filterBy, setFilterBy] = useState<string>('')
  const [isMapLoaded, setIsMapLoaded] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)
  const googleMapRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const { toast } = useToast()

  const filteredBrands = brands.filter(brand => {
    const matchesSearch = brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         brand.business_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         brand.location.address.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = !filterBy || 
                         brand.core_values.includes(filterBy) ||
                         brand.certification_level.toLowerCase() === filterBy.toLowerCase()
    
    return matchesSearch && matchesFilter
  })

  const loadGoogleMaps = () => {
    const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

    if (!GOOGLE_MAPS_API_KEY) {
      toast({
        title: "Map unavailable",
        description: "Google Maps API key not configured. Contact support for assistance.",
        variant: "destructive",
      })
      return
    }

    if (window.google) {
      initializeMap()
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`
    script.async = true
    script.defer = true
    script.onload = initializeMap
    script.onerror = () => {
      toast({
        title: "Map error",
        description: "Failed to load Google Maps. Please refresh the page.",
        variant: "destructive",
      })
    }
    document.head.appendChild(script)
  }

  const initializeMap = () => {
    if (!mapRef.current) return

    // Center map on US (can be changed to user's location)
    const center = { lat: 39.8283, lng: -98.5795 }
    
    const map = new google.maps.Map(mapRef.current, {
      zoom: 4,
      center,
      styles: [
        {
          "featureType": "all",
          "elementType": "geometry.fill",
          "stylers": [{"color": "#1a1a1a"}]
        },
        {
          "featureType": "all",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#ffffff"}]
        },
        {
          "featureType": "all",
          "elementType": "labels.text.stroke",
          "stylers": [{"color": "#000000"}, {"lightness": 13}]
        },
        {
          "featureType": "water",
          "elementType": "geometry",
          "stylers": [{"color": "#000000"}]
        },
        {
          "featureType": "road",
          "elementType": "geometry.stroke",
          "stylers": [{"color": "#333333"}]
        }
      ]
    })

    googleMapRef.current = map
    addMarkersToMap(map)
    setIsMapLoaded(true)
  }

  const addMarkersToMap = (map: google.maps.Map) => {
    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null))
    markersRef.current = []

    filteredBrands.forEach(brand => {
      const marker = new google.maps.Marker({
        position: { lat: brand.location.latitude, lng: brand.location.longitude },
        map,
        title: brand.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: getCertificationColor(brand.certification_level),
          fillOpacity: 0.8,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 8
        }
      })

      marker.addListener('click', () => {
        setSelectedBrand(brand)
        
        // Create info window
        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="color: #000; padding: 10px; max-width: 250px;">
              <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold;">${brand.name}</h3>
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #666;">${brand.business_type}</p>
              <p style="margin: 0 0 8px 0; font-size: 12px;">${brand.location.address}</p>
              <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 8px;">
                <span style="font-size: 12px; color: #666;">Certification:</span>
                <span style="font-size: 12px; font-weight: bold; color: ${getCertificationColor(brand.certification_level)};">
                  ${brand.certification_level}
                </span>
              </div>
              <div style="display: flex; align-items: center; gap: 4px;">
                <span style="font-size: 12px;">★ ${brand.rating}</span>
                <span style="font-size: 12px; color: #666;">• ${brand.total_sponsored.toLocaleString()} sponsored</span>
              </div>
            </div>
          `
        })
        
        infoWindow.open(map, marker)
      })

      markersRef.current.push(marker)
    })
  }

  const getCertificationColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'gold': return '#FFD700'
      case 'silver': return '#C0C0C0'
      case 'bronze': return '#CD7F32'
      default: return '#20B2AA'
    }
  }

  useEffect(() => {
    if (activeTab === 'map') {
      loadGoogleMaps()
    }
  }, [activeTab])

  useEffect(() => {
    if (googleMapRef.current && isMapLoaded) {
      addMarkersToMap(googleMapRef.current)
    }
  }, [filteredBrands, isMapLoaded])

  const getStatsData = () => {
    const totalBrands = brands.length
    const goldCertified = brands.filter(b => b.certification_level === 'Gold').length
    const totalSponsored = brands.reduce((sum, b) => sum + b.total_sponsored, 0)
    const avgRating = brands.reduce((sum, b) => sum + b.rating, 0) / brands.length

    return { totalBrands, goldCertified, totalSponsored, avgRating }
  }

  const stats = getStatsData()

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-600/20 rounded-lg">
              <MapPin className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.totalBrands}</p>
              <p className="text-sm text-muted-foreground">Conscious Brands</p>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-600/20 rounded-lg">
              <Award className="h-5 w-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.goldCertified}</p>
              <p className="text-sm text-muted-foreground">Gold Certified</p>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-600/20 rounded-lg">
              <Heart className="h-5 w-5 text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">${stats.totalSponsored.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Sponsored</p>
            </div>
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-600/20 rounded-lg">
              <Star className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stats.avgRating.toFixed(1)}</p>
              <p className="text-sm text-muted-foreground">Avg Rating</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search brands by name, type, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white text-sm"
          >
            <option value="">All Brands</option>
            <option value="gold">Gold Certified</option>
            <option value="silver">Silver Certified</option>
            <option value="bronze">Bronze Certified</option>
            <option value="clean_air">Clean Air</option>
            <option value="clean_water">Clean Water</option>
            <option value="safe_cities">Safe Cities</option>
            <option value="zero_waste">Zero Waste</option>
            <option value="fair_trade">Fair Trade</option>
          </select>
        </div>
      </div>

      {/* Map/List Toggle */}
      <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-muted border border-border">
          <TabsTrigger value="map" className="data-[state=active]:bg-background text-muted-foreground data-[state=active]:text-foreground">
            <MapPin className="h-4 w-4 mr-2" />
            Map View
          </TabsTrigger>
          <TabsTrigger value="list" className="data-[state=active]:bg-background text-muted-foreground data-[state=active]:text-foreground">
            <Search className="h-4 w-4 mr-2" />
            List View ({filteredBrands.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="map" className="mt-6">
          <div className="card overflow-hidden">
            <div 
              ref={mapRef} 
              className="w-full h-[600px]"
              style={{ minHeight: '600px' }}
            >
              {!isMapLoaded && (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading map...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Map Legend */}
          <div className="mt-4 p-4 bg-card border rounded-lg">
            <h4 className="text-sm font-medium text-foreground mb-3">Certification Levels</h4>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                <span className="text-sm text-muted-foreground">Gold Certified</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-gray-400"></div>
                <span className="text-sm text-muted-foreground">Silver Certified</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-amber-600"></div>
                <span className="text-sm text-muted-foreground">Bronze Certified</span>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="list" className="mt-6">
          {filteredBrands.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBrands.map((brand) => (
                <BrandCard
                  key={brand.id}
                  brand={brand}
                  onSelect={setSelectedBrand}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="mx-auto max-w-md">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">No brands found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filters to find conscious brands.
                </p>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Brand Detail Modal */}
      {selectedBrand && (
        <BrandModal
          brand={selectedBrand}
          isOpen={!!selectedBrand}
          onClose={() => setSelectedBrand(null)}
        />
      )}
    </div>
  )
}
