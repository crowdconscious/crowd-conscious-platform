import React, { useEffect, useRef, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building, MapPin, Search, List, Map as MapIcon, CheckCircle, MapPinOff } from 'lucide-react';

interface ConsciousBrand {
  id: string;
  brand_name: string;
  address: string;
  latitude: number;
  longitude: number;
  is_conscious_verified: boolean;
  certification_count: number;
  certifications: Array<{ name: string; id: string }>;
  brand_location: { lat: number; lng: number };
}

const GoogleMapView = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const [brands, setBrands] = useState<ConsciousBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [mapLoading, setMapLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCommunity, setSelectedCommunity] = useState<string>('all');
  const [communities, setCommunities] = useState<Array<{ id: string; name: string }>>([]);
  const [showUserCommunityOnly, setShowUserCommunityOnly] = useState(false);
  const [userCommunityBrands, setUserCommunityBrands] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [filteredBrands, setFilteredBrands] = useState<ConsciousBrand[]>([]);

  // Get marker color based on certification count
  const getMarkerColor = (certCount: number) => {
    if (certCount >= 5) return '#FFD700'; // Gold
    if (certCount >= 2) return '#2563EB'; // Blue
    return '#059669'; // Green
  };

  // Create custom marker icon
  const createMarkerIcon = (brand: ConsciousBrand) => {
    const color = getMarkerColor(brand.certification_count);
    return {
      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
        <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" fill="${color}" stroke="white" stroke-width="2"/>
          <g transform="translate(12, 12)">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" fill="white"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" fill="white"/>
            <circle cx="20" cy="8" r="3" fill="white"/>
            <path d="m9 12 2 2 4-4" stroke="#059669" stroke-width="2" fill="none"/>
          </g>
        </svg>
      `)}`,
      scaledSize: new google.maps.Size(40, 40),
      anchor: new google.maps.Point(20, 20)
    };
  };

  // Create info window content
  const createInfoWindowContent = (brand: ConsciousBrand) => {
    const certifications = brand.certifications || [];
    return `
      <div style="padding: 16px; min-width: 250px; font-family: sans-serif;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <h3 style="margin: 0; font-size: 18px; font-weight: 600; color: #111;">${brand.brand_name}</h3>
          ${brand.is_conscious_verified ? '<div style="color: #16a34a;">✓</div>' : ''}
        </div>
        <p style="margin: 0 0 12px 0; font-size: 14px; color: #666;">${brand.address || 'Address not available'}</p>
        <div style="margin-bottom: 8px;">
          <div style="display: flex; align-items: center; gap: 4px;">
            <span style="font-size: 14px; font-weight: 500;">Certifications: ${brand.certification_count}</span>
          </div>
          ${certifications.length > 0 ? `
            <div style="margin-top: 8px;">
              <p style="margin: 0 0 4px 0; font-size: 14px; font-weight: 500; color: #374151;">Certified by:</p>
              <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                ${certifications.map(cert => `
                  <span style="display: inline-block; background-color: #ecfdf5; color: #065f46; font-size: 12px; padding: 2px 8px; border-radius: 12px;">
                    ${cert.name}
                  </span>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
        <button 
          onclick="window.open('/brand/${brand.id}', '_blank')"
          style="width: 100%; background-color: #0d9488; color: white; font-size: 14px; padding: 8px 16px; border-radius: 6px; border: none; cursor: pointer; margin-top: 12px;"
          onmouseover="this.style.backgroundColor='#0f766e'"
          onmouseout="this.style.backgroundColor='#0d9488'"
        >
          View Brand Profile
        </button>
      </div>
    `;
  };

  // Initialize Google Maps
  const initializeMap = useCallback(async () => {
    if (!mapRef.current || googleMapRef.current) return;

    try {
      setMapLoading(true);
      
      // Get Google Maps API key from Supabase edge function
      const { data, error } = await supabase.functions.invoke('get-google-maps-key');
      
      if (error) throw error;
      
      const apiKey = data?.apiKey;
      if (!apiKey) {
        throw new Error('Google Maps API key not available');
      }

      // Load Google Maps script
      if (!window.google) {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
        script.async = true;
        script.defer = true;
        
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      // Initialize the map
      googleMapRef.current = new google.maps.Map(mapRef.current, {
        center: { lat: 39.8283, lng: -98.5795 }, // Center of US
        zoom: 4,
        mapTypeControl: true,
        streetViewControl: true,
        fullscreenControl: true,
        zoomControl: true,
        styles: [
          {
            featureType: 'all',
            elementType: 'geometry.fill',
            stylers: [{ weight: '2.00' }]
          },
          {
            featureType: 'all',
            elementType: 'geometry.stroke',
            stylers: [{ color: '#9c9c9c' }]
          },
          {
            featureType: 'all',
            elementType: 'labels.text',
            stylers: [{ visibility: 'on' }]
          }
        ]
      });

      // Initialize info window
      infoWindowRef.current = new google.maps.InfoWindow();

      setMapLoading(false);
    } catch (error: any) {
      console.error('Error initializing Google Maps:', error);
      toast({
        title: "Map Error",
        description: "Failed to load Google Maps. Please check your API key configuration.",
        variant: "destructive",
      });
      setMapLoading(false);
    }
  }, [toast]);

  // Add markers to map
  const addMarkersToMap = useCallback(() => {
    if (!googleMapRef.current || !infoWindowRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // Add new markers
    filteredBrands.forEach(brand => {
      if (brand.latitude && brand.longitude && googleMapRef.current) {
        const marker = new google.maps.Marker({
          position: { lat: brand.latitude, lng: brand.longitude },
          map: googleMapRef.current,
          icon: createMarkerIcon(brand),
          title: brand.brand_name
        });

        marker.addListener('click', () => {
          if (infoWindowRef.current) {
            infoWindowRef.current.setContent(createInfoWindowContent(brand));
            infoWindowRef.current.open(googleMapRef.current, marker);
          }
        });

        markersRef.current.push(marker);
      }
    });

    // Fit map bounds to show all markers
    if (markersRef.current.length > 0 && googleMapRef.current) {
      const bounds = new google.maps.LatLngBounds();
      markersRef.current.forEach(marker => {
        const position = marker.getPosition();
        if (position) bounds.extend(position);
      });
      googleMapRef.current.fitBounds(bounds);
      
      // Ensure minimum zoom level
      const listener = google.maps.event.addListener(googleMapRef.current, 'bounds_changed', () => {
        if (googleMapRef.current && googleMapRef.current.getZoom() && googleMapRef.current.getZoom()! > 15) {
          googleMapRef.current.setZoom(15);
        }
        google.maps.event.removeListener(listener);
      });
    }
  }, [filteredBrands]);

  // Fetch conscious brands
  const fetchConsciousBrands = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.rpc('get_conscious_brands_for_map');
      
      if (error) {
        console.error('Error fetching brands:', error);
        setError(error.message);
        return;
      }
      
      const transformedData = (data || []).map((item: any) => {
        const coords = item.brand_location?.coordinates || [item.longitude, item.latitude];
        return {
          id: item.id,
          brand_name: item.brand_name,
          address: item.brand_address,
          latitude: coords[1] || item.latitude,
          longitude: coords[0] || item.longitude,
          is_conscious_verified: true,
          certification_count: item.certification_count || 0,
          certifications: (item.communities || []).map((name: string, index: number) => ({
            id: `cert-${index}`,
            name
          })),
          brand_location: { lat: coords[1] || item.latitude, lng: coords[0] || item.longitude }
        };
      });
      
      setBrands(transformedData);
    } catch (err: any) {
      console.error('Unexpected error:', err);
      setError('Failed to load conscious brands');
      toast({
        title: "Error",
        description: "Failed to load conscious brands",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Fetch user's community brands
  const fetchUserCommunityBrands = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase.rpc('get_user_community_brands', {
        p_user_id: user.id
      });
      
      if (error) throw error;
      
      setUserCommunityBrands(data?.map((item: any) => item.brand_id) || []);
    } catch (error: any) {
      console.error('Error fetching user community brands:', error);
    }
  }, [user]);

  // Fetch communities for filter
  const fetchCommunities = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('certifications')
        .select('id, name')
        .eq('is_published', true);
      
      if (error) throw error;
      
      setCommunities(data || []);
    } catch (error: any) {
      console.error('Error fetching communities:', error);
    }
  }, []);

  // Filter brands based on selected filters
  useEffect(() => {
    let filtered = [...brands];

    if (selectedCommunity !== 'all') {
      filtered = filtered.filter(brand => 
        brand.certifications?.some(cert => cert.id === selectedCommunity)
      );
    }

    if (showUserCommunityOnly && user) {
      filtered = filtered.filter(brand => 
        userCommunityBrands.includes(brand.id)
      );
    }

    if (searchLocation.trim()) {
      const searchTerm = searchLocation.toLowerCase();
      filtered = filtered.filter(brand =>
        brand.brand_name.toLowerCase().includes(searchTerm) ||
        (brand.address && brand.address.toLowerCase().includes(searchTerm))
      );
    }

    setFilteredBrands(filtered);
  }, [brands, selectedCommunity, showUserCommunityOnly, userCommunityBrands, searchLocation, user]);

  // Update markers when filtered brands change
  useEffect(() => {
    if (googleMapRef.current && viewMode === 'map' && !mapLoading) {
      addMarkersToMap();
    }
  }, [filteredBrands, addMarkersToMap, viewMode, mapLoading]);

  // Set up real-time updates
  useEffect(() => {
    const channel = supabase
      .channel('business_certifications_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'business_certifications'
      }, () => {
        fetchConsciousBrands();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchConsciousBrands]);

  // Initialize map and fetch data
  useEffect(() => {
    initializeMap();
    fetchConsciousBrands();
    fetchCommunities();
    if (user) {
      fetchUserCommunityBrands();
    }
  }, [initializeMap, fetchConsciousBrands, fetchCommunities, fetchUserCommunityBrands, user]);

  return (
    <div className="h-full flex flex-col">
      {/* Controls */}
      <div className="p-4 bg-white border-b space-y-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by brand name or location..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Community Filter */}
          <Select value={selectedCommunity} onValueChange={setSelectedCommunity}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by community" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Communities</SelectItem>
              {communities.map(community => (
                <SelectItem key={community.id} value={community.id}>
                  {community.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* User Communities Toggle */}
          {user && (
            <div className="flex items-center space-x-2">
              <Switch
                id="user-communities"
                checked={showUserCommunityOnly}
                onCheckedChange={setShowUserCommunityOnly}
              />
              <Label htmlFor="user-communities" className="text-sm">
                My communities only
              </Label>
            </div>
          )}

          {/* View Mode Toggle */}
          <div className="flex rounded-md border">
            <Button
              variant={viewMode === 'map' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('map')}
              className="rounded-r-none"
            >
              <MapIcon size={16} className="mr-1" />
              Map
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="rounded-l-none"
            >
              <List size={16} className="mr-1" />
              List
            </Button>
          </div>
        </div>

        <div className="text-sm text-gray-600">
          Showing {filteredBrands.length} conscious brands
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative">
        {error ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <MapPinOff className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">{error}</p>
            <p className="text-sm text-muted-foreground">
              {brands.length === 0 ? 'No conscious brands yet. Be the first!' : 'Try refreshing the page'}
            </p>
            <Button 
              onClick={fetchConsciousBrands} 
              variant="outline" 
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : viewMode === 'map' ? (
          <div className="w-full h-full relative">
            {mapLoading && (
              <div className="absolute inset-0 bg-gray-100 dark:bg-gray-700 flex items-center justify-center z-10">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mb-2"></div>
                  <p className="text-gray-600">Loading map...</p>
                </div>
              </div>
            )}
            <div ref={mapRef} className="w-full h-full" />
          </div>
        ) : (
          <div className="h-full overflow-y-auto p-4">
            <div className="grid gap-4">
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                  <p className="mt-2 text-gray-600">Loading brands...</p>
                </div>
              ) : filteredBrands.length === 0 ? (
                <div className="text-center py-8">
                  <Building className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <p className="text-gray-600">No conscious brands found</p>
                </div>
              ) : (
                filteredBrands.map(brand => (
                  <Card key={brand.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{brand.brand_name}</h3>
                            {brand.is_conscious_verified && (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            )}
                          </div>
                          <div className="flex items-center text-gray-600 mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            <span className="text-sm">{brand.address || 'Address not available'}</span>
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            <Badge variant="secondary">
                              {brand.certification_count} certifications
                            </Badge>
                            <div 
                              className="w-4 h-4 rounded-full border-2 border-white"
                              style={{ backgroundColor: getMarkerColor(brand.certification_count) }}
                            />
                          </div>
                          {brand.certifications && brand.certifications.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-gray-700 mb-1">Certified by:</p>
                              <div className="flex flex-wrap gap-1">
                                {brand.certifications.map(cert => (
                                  <Badge key={cert.id} variant="outline" className="text-xs">
                                    {cert.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <Button
                          onClick={() => window.open(`/brand/${brand.id}`, '_blank')}
                          size="sm"
                          className="ml-4"
                        >
                          View Profile
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoogleMapView;