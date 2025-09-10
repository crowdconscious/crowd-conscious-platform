
import { BusinessLocation } from '@/types/business';
import { supabase } from '@/integrations/supabase/client';

export const createBusinessMarker = async (
  business: BusinessLocation,
  map: google.maps.Map,
  onMarkerClick: (business: BusinessLocation) => void
): Promise<google.maps.Marker | null> => {
  console.log('🎯 Creating Google Maps marker for:', business.name, 'at coordinates:', [business.longitude, business.latitude]);
  
  try {
    // Validate coordinates
    const lng = Number(business.longitude);
    const lat = Number(business.latitude);
    
    if (isNaN(lng) || isNaN(lat)) {
      console.error('❌ Invalid coordinates for business:', business.name, { lng, lat });
      return null;
    }

    // Check if coordinates are within valid ranges
    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      console.error('❌ Coordinates out of range for business:', business.name, { lng, lat });
      return null;
    }

    // Create marker with optimized settings
    const marker = new google.maps.Marker({
      position: { lat, lng },
      map: map,
      title: business.name,
      optimized: true, // Enable optimization for better performance
      clickable: true
    });

    // Create info window with reduced content for better performance
    const infoWindow = new google.maps.InfoWindow({
      content: `
        <div style="padding: 8px; text-align: center; max-width: 180px;">
          <h3 style="font-weight: 600; color: #111827; margin: 0 0 4px 0; font-size: 14px;">${business.name}</h3>
          <p style="color: #6b7280; margin: 0 0 4px 0; font-size: 12px;">${business.business_categories?.name || 'Business'}</p>
          ${business.address ? `<p style="color: #9ca3af; margin: 0; font-size: 11px;">${business.address.substring(0, 50)}${business.address.length > 50 ? '...' : ''}</p>` : ''}
        </div>
      `
    });

    // Add click listener with debouncing
    let clickTimeout: NodeJS.Timeout | null = null;
    marker.addListener('click', () => {
      if (clickTimeout) {
        clearTimeout(clickTimeout);
      }
      
      clickTimeout = setTimeout(() => {
        console.log('🖱️ Google Maps marker clicked for business:', business.name);
        infoWindow.open(map, marker);
        onMarkerClick(business);
        clickTimeout = null;
      }, 50); // Small debounce to prevent rapid clicks
    });

    // Load custom icon asynchronously without blocking
    setTimeout(async () => {
      try {
        const logoPath = business.logo_url || 'Logo PIN.png';
        const { data: { publicUrl } } = supabase.storage
          .from('business-logos')
          .getPublicUrl(logoPath);
        
        if (publicUrl) {
          const icon = {
            url: publicUrl + '?v=' + Date.now(),
            scaledSize: new google.maps.Size(32, 32), // Smaller size for better performance
            origin: new google.maps.Point(0, 0),
            anchor: new google.maps.Point(16, 16)
          };
          
          marker.setIcon(icon);
          console.log('✅ Custom icon loaded for:', business.name);
        }
      } catch (error) {
        console.log('⚠️ Logo loading error for', business.name, ':', error);
        // Continue with default marker if logo fails
      }
    }, 200); // Delayed to prevent blocking marker creation

    console.log('✅ Google Maps marker created successfully for:', business.name);
    return marker;

  } catch (error) {
    console.error('❌ Error creating Google Maps marker for', business.name, ':', error);
    return null;
  }
};

export const fitMapToBounds = (
  map: google.maps.Map,
  businesses: BusinessLocation[],
  options: {
    padding?: number;
    maxZoom?: number;
  } = {}
) => {
  const coordinates = businesses
    .filter(b => b.latitude && b.longitude)
    .map(b => ({ lat: Number(b.latitude), lng: Number(b.longitude) }));

  console.log('Fitting Google Maps bounds for coordinates:', coordinates.length);

  if (coordinates.length > 0) {
    const bounds = new google.maps.LatLngBounds();
    coordinates.forEach(coord => bounds.extend(coord));
    
    const defaultOptions = {
      padding: 50,
      maxZoom: 16
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    console.log('Fitting bounds with options:', finalOptions);
    
    // Use fitBounds with padding
    map.fitBounds(bounds, finalOptions.padding);
    
    // Ensure max zoom is respected with a small delay
    const listener = google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
      if (map.getZoom()! > finalOptions.maxZoom) {
        map.setZoom(finalOptions.maxZoom);
      }
    });

    // Clean up listener after 2 seconds as a safety measure
    setTimeout(() => {
      if (listener) {
        google.maps.event.removeListener(listener);
      }
    }, 2000);
  }
};
