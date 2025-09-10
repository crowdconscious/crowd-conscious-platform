
import React from 'react';
import { BusinessLocation } from '@/types/business';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { MapPin, Building2, X } from 'lucide-react';
import BusinessDetailsPanel from '../BusinessDetailsPanel';

interface MapFiltersSectionProps {
  businesses: BusinessLocation[];
  selectedCity: string;
  selectedBusiness: string;
  selectedLocation: BusinessLocation | null;
  onCityChange: (city: string) => void;
  onBusinessChange: (businessId: string) => void;
}

const MapFiltersSection: React.FC<MapFiltersSectionProps> = ({
  businesses,
  selectedCity,
  selectedBusiness,
  selectedLocation,
  onCityChange,
  onBusinessChange
}) => {
  // Extract unique cities from business addresses
  const cities = React.useMemo(() => {
    const citySet = new Set<string>();
    businesses.forEach(business => {
      if (business.address) {
        // Extract city from address (simple extraction)
        const addressParts = business.address.split(',').map(part => part.trim());
        if (addressParts.length >= 2) {
          citySet.add(addressParts[addressParts.length - 2]);
        }
      }
    });
    return Array.from(citySet).sort();
  }, [businesses]);

  // Filter businesses by selected city
  const cityBusinesses = React.useMemo(() => {
    if (!selectedCity || selectedCity === 'all') return businesses;
    return businesses.filter(business => 
      business.address?.toLowerCase().includes(selectedCity.toLowerCase())
    );
  }, [businesses, selectedCity]);

  const handleClearSelection = () => {
    onCityChange('');
    onBusinessChange('');
  };

  const handleCityChange = (value: string) => {
    onCityChange(value === 'all' ? '' : value);
  };

  const handleBusinessChange = (value: string) => {
    onBusinessChange(value === 'all' ? '' : value);
  };

  return (
    <div className="space-y-4">
      {/* Filters Card */}
      <div className="bg-card rounded-xl shadow-lg p-6 border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-primary" />
            Filter Locations
          </h3>
          {(selectedCity || selectedBusiness) && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearSelection}
              className="text-foreground border-border hover:bg-muted"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          )}
        </div>

        <div className="space-y-4">
          {/* City Filter */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Filter by City
            </label>
            <Select value={selectedCity || 'all'} onValueChange={handleCityChange}>
              <SelectTrigger className="w-full bg-background border-border text-foreground">
                <SelectValue placeholder="Select a city..." />
              </SelectTrigger>
              <SelectContent className="z-50 bg-popover text-popover-foreground border border-border">
                <SelectItem value="all">All Cities</SelectItem>
                {cities.map(city => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Business Filter */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Select Specific Business
            </label>
            <Select 
              value={selectedBusiness || 'all'} 
              onValueChange={handleBusinessChange}
              disabled={cityBusinesses.length === 0}
            >
              <SelectTrigger className="w-full bg-background border-border text-foreground">
                <SelectValue placeholder="Select a business..." />
              </SelectTrigger>
              <SelectContent className="z-50 bg-popover text-popover-foreground border border-border">
                <SelectItem value="all">All Businesses</SelectItem>
                {cityBusinesses.map(business => (
                  <SelectItem key={business.id} value={business.id}>
                    <div className="flex items-center">
                      <Building2 className="w-4 h-4 mr-2 text-primary" />
                      <span className="truncate">{business.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Filter Summary */}
        <div className="mt-4 p-3 bg-muted rounded-lg">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{cityBusinesses.length}</span> businesses
            {selectedCity && <span> in {selectedCity}</span>}
          </p>
        </div>
      </div>

      {/* Business Details Panel */}
      {selectedLocation && (
        <BusinessDetailsPanel selectedLocation={selectedLocation} />
      )}
    </div>
  );
};

export default MapFiltersSection;
