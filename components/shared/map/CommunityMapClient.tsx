'use client'

import React from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import CommunityMapMarkers, { CommunityMapData } from './CommunityMapMarkers'
import CommunityMapFilters, { MapFilters } from './CommunityMapFilters'
import { 
  MapIcon, 
  ListBulletIcon,
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
  UsersIcon,
  CurrencyDollarIcon,
  MapPinIcon
} from '@heroicons/react/24/outline'
import Link from 'next/link'

interface CommunityMapClientProps {
  user: any
  userType: string
}

export default function CommunityMapClient({ user, userType }: CommunityMapClientProps) {
  const { toast } = useToast()
  const mapRef = React.useRef<HTMLDivElement>(null)
  const googleMapRef = React.useRef<google.maps.Map | null>(null)
  
  const [isMapLoaded, setIsMapLoaded] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [communities, setCommunities] = React.useState<CommunityMapData[]>([])
  const [activeTab, setActiveTab] = React.useState<'map' | 'list'>('map')
  const [selectedCommunity, setSelectedCommunity] = React.useState<CommunityMapData | null>(null)
  
  const [filters, setFilters] = React.useState<MapFilters>({
    core_values: [],
    need_category: null,
    min_funding: null,
    max_funding: null,
    urgent_only: false
  })

  // Load Google Maps
  const loadGoogleMaps = React.useCallback(() => {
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
  }, [toast])

  // Initialize map
  const initializeMap = React.useCallback(() => {
    if (!mapRef.current) return

    // Center map on Mexico City (where the company operates)
    const center = { lat: 19.4326, lng: -99.1332 }
    
    const map = new google.maps.Map(mapRef.current, {
      zoom: 11,
      center,
      styles: [
        {
          "featureType": "all",
          "elementType": "geometry.fill",
          "stylers": [{"color": "#f8fafc"}]
        },
        {
          "featureType": "all",
          "elementType": "labels.text.fill",
          "stylers": [{"color": "#374151"}]
        },
        {
          "featureType": "water",
          "elementType": "geometry",
          "stylers": [{"color": "#3b82f6"}, {"lightness": 20}]
        },
        {
          "featureType": "road",
          "elementType": "geometry.stroke",
          "stylers": [{"color": "#e5e7eb"}]
        },
        {
          "featureType": "landscape",
          "elementType": "geometry",
          "stylers": [{"color": "#f9fafb"}]
        }
      ],
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
      zoomControl: true
    })

    googleMapRef.current = map
    setIsMapLoaded(true)
  }, [])

  // Fetch communities based on filters
  const fetchCommunities = React.useCallback(async () => {
    setIsLoading(true)
    
    try {
      // Build query parameters
      const queryParams = new URLSearchParams()
      
      if (filters.core_values.length > 0) {
        queryParams.set('core_values', filters.core_values.join(','))
      }
      if (filters.need_category) {
        queryParams.set('need_category', filters.need_category)
      }
      if (filters.min_funding) {
        queryParams.set('min_funding', filters.min_funding)
      }
      if (filters.max_funding) {
        queryParams.set('max_funding', filters.max_funding)
      }
      if (filters.urgent_only) {
        queryParams.set('urgent_only', 'true')
      }

      const response = await fetch(`/api/communities/map?${queryParams.toString()}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch communities')
      }

      setCommunities(data.communities || [])
      
      // Show success message for brand users
      if (userType === 'brand' && data.communities?.length > 0) {
        toast({
          title: "Communities found",
          description: `Found ${data.communities.length} communities with sponsorship opportunities.`,
        })
      }

    } catch (error: any) {
      console.error('Fetch communities error:', error)
      toast({
        title: "Error loading communities",
        description: error.message || "Failed to load community data. Please try again.",
        variant: "destructive",
      })
      setCommunities([])
    } finally {
      setIsLoading(false)
    }
  }, [filters, userType, toast])

  // Load map on component mount
  React.useEffect(() => {
    loadGoogleMaps()
  }, [loadGoogleMaps])

  // Fetch communities when filters change
  React.useEffect(() => {
    fetchCommunities()
  }, [fetchCommunities])

  const urgentCommunities = communities.filter(c => c.urgency_level === 'critical' || c.urgency_level === 'high')
  const totalFundingOpportunities = communities.reduce((sum, c) => sum + c.total_funding_goal, 0)

  return (
    <div className="space-y-6">
      {/* Filters */}
      <CommunityMapFilters
        filters={filters}
        onFiltersChange={setFilters}
        isLoading={isLoading}
        resultCount={communities.length}
      />

      {/* Stats Cards (for brands) */}
      {userType === 'brand' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <MapPinIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="font-semibold text-high-contrast">{communities.length}</div>
                <div className="text-sm text-medium-contrast">Communities Found</div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <div className="font-semibold text-high-contrast">{urgentCommunities.length}</div>
                <div className="text-sm text-medium-contrast">Urgent Needs</div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <CurrencyDollarIcon className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="font-semibold text-high-contrast">
                  ${totalFundingOpportunities.toLocaleString()}
                </div>
                <div className="text-sm text-medium-contrast">Total Opportunities</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Map/List Toggle */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'map' | 'list')}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="map" className="flex items-center gap-2">
            <MapIcon className="h-4 w-4" />
            Map View
          </TabsTrigger>
          <TabsTrigger value="list" className="flex items-center gap-2">
            <ListBulletIcon className="h-4 w-4" />
            List View
          </TabsTrigger>
        </TabsList>

        {/* Map Tab */}
        <TabsContent value="map">
          <Card>
            <div 
              ref={mapRef} 
              className="w-full h-[600px] rounded-lg"
              style={{ minHeight: '400px' }}
            />
            {isLoading && (
              <div className="absolute inset-0 bg-white/80 dark:bg-black/80 flex items-center justify-center rounded-lg">
                <div className="text-center">
                  <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-2"></div>
                  <p className="text-medium-contrast">Loading communities...</p>
                </div>
              </div>
            )}
          </Card>

          {/* Map Community Markers */}
          <CommunityMapMarkers
            communities={communities}
            googleMap={googleMapRef.current}
            isMapLoaded={isMapLoaded}
            onCommunitySelect={setSelectedCommunity}
          />

          {/* Selected Community Info Display */}
          {selectedCommunity && (
            <div className="mt-6">
              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {/* Community Logo */}
                      {selectedCommunity.logo_url ? (
                        <img
                          src={selectedCommunity.logo_url}
                          alt={`${selectedCommunity.name} logo`}
                          className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 border-2 border-primary/20 flex items-center justify-center">
                          <UsersIcon className="h-6 w-6 text-primary/70" />
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-semibold text-high-contrast">
                            {selectedCommunity.name}
                          </h3>
                          {(selectedCommunity.urgency_level === 'critical' || selectedCommunity.urgency_level === 'high') && (
                            <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-medium-contrast mb-3 line-clamp-2">
                      {selectedCommunity.description}
                    </p>
                    
                    {/* Location & Stats */}
                    <div className="flex flex-wrap gap-4 text-sm text-medium-contrast mb-3">
                      <div className="flex items-center gap-1">
                        <MapPinIcon className="h-4 w-4" />
                        <span>{selectedCommunity.location_address}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <UsersIcon className="h-4 w-4" />
                        <span>{selectedCommunity.member_count} members</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CurrencyDollarIcon className="h-4 w-4" />
                        <span>{selectedCommunity.total_needs} funding needs</span>
                      </div>
                    </div>

                    {/* Featured Need */}
                    {selectedCommunity.featured_need && (
                      <div className="card p-3 bg-muted mb-3">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-high-contrast">
                            {selectedCommunity.featured_need.title}
                          </h4>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            selectedCommunity.featured_need.priority === 'critical' 
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                              : selectedCommunity.featured_need.priority === 'high'
                              ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }`}>
                            {selectedCommunity.featured_need.priority}
                          </span>
                        </div>
                        <div className="text-sm text-medium-contrast mb-2">
                          {selectedCommunity.featured_need.category} • Goal: ${selectedCommunity.featured_need.funding_goal.toLocaleString()}
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                            style={{ 
                              width: `${Math.min((selectedCommunity.featured_need.current_funding / selectedCommunity.featured_need.funding_goal) * 100, 100)}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button asChild variant="outline" className="flex-1">
                    <Link href={`/communities/${selectedCommunity.id}`}>
                      View Community
                    </Link>
                  </Button>
                  
                  {selectedCommunity.featured_need && userType === 'brand' && (
                    <Button asChild className="flex-1">
                      <Link href={`/communities/${selectedCommunity.id}?tab=needs&need=${selectedCommunity.featured_need.id}`}>
                        <CurrencyDollarIcon className="h-4 w-4 mr-2" />
                        Sponsor Need
                      </Link>
                    </Button>
                  )}
                  
                  {selectedCommunity.total_needs > 1 && (
                    <Button asChild variant="outline">
                      <Link href={`/communities/${selectedCommunity.id}?tab=needs`}>
                        View All Needs ({selectedCommunity.total_needs})
                      </Link>
                    </Button>
                  )}

                  {/* Close button */}
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedCommunity(null)}
                    className="px-3"
                  >
                    ✕
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* List Tab */}
        <TabsContent value="list" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-medium-contrast">Loading communities...</p>
            </div>
          ) : communities.length === 0 ? (
            <Card className="p-8 text-center">
              <MagnifyingGlassIcon className="h-12 w-12 text-medium-contrast mx-auto mb-4" />
              <h3 className="text-lg font-medium text-high-contrast mb-2">No communities found</h3>
              <p className="text-medium-contrast mb-4">
                Try adjusting your filters to find communities in your area.
              </p>
              <Button onClick={() => setFilters({
                core_values: [],
                need_category: null,
                min_funding: null,
                max_funding: null,
                urgent_only: false
              })}>
                Clear All Filters
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4">
              {communities.map((community) => (
                <Card key={community.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-semibold text-high-contrast">
                          {community.name}
                        </h3>
                        {(community.urgency_level === 'critical' || community.urgency_level === 'high') && (
                          <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <p className="text-medium-contrast mb-3 line-clamp-2">
                        {community.description}
                      </p>
                      
                      {/* Location & Stats */}
                      <div className="flex flex-wrap gap-4 text-sm text-medium-contrast mb-3">
                        <div className="flex items-center gap-1">
                          <MapPinIcon className="h-4 w-4" />
                          <span>{community.location_address}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <UsersIcon className="h-4 w-4" />
                          <span>{community.member_count} members</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CurrencyDollarIcon className="h-4 w-4" />
                          <span>{community.total_needs} funding needs</span>
                        </div>
                      </div>

                      {/* Featured Need */}
                      {community.featured_need && (
                        <div className="card p-3 bg-muted mb-3">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-high-contrast">
                              {community.featured_need.title}
                            </h4>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              community.featured_need.priority === 'critical' 
                                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                : community.featured_need.priority === 'high'
                                ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            }`}>
                              {community.featured_need.priority}
                            </span>
                          </div>
                          <div className="text-sm text-medium-contrast mb-2">
                            {community.featured_need.category} • Goal: ${community.featured_need.funding_goal.toLocaleString()}
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                              style={{ 
                                width: `${Math.min((community.featured_need.current_funding / community.featured_need.funding_goal) * 100, 100)}%` 
                              }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button asChild variant="outline" className="flex-1">
                      <Link href={`/communities/${community.id}`}>
                        View Community
                      </Link>
                    </Button>
                    
                    {community.featured_need && userType === 'brand' && (
                      <Button asChild className="flex-1">
                        <Link href={`/communities/${community.id}?tab=needs&need=${community.featured_need.id}`}>
                          <CurrencyDollarIcon className="h-4 w-4 mr-2" />
                          Sponsor Need
                        </Link>
                      </Button>
                    )}
                    
                    {community.total_needs > 1 && (
                      <Button asChild variant="outline">
                        <Link href={`/communities/${community.id}?tab=needs`}>
                          View All Needs ({community.total_needs})
                        </Link>
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}


