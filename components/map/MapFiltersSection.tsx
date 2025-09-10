
import React from 'react';
import { BrandLocation } from '@/types/brand';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { MapPin, Building2, X } from 'lucide-react';
import BrandDetailsPanel from '../BrandDetailsPanel';

interface MapFiltersSectionProps {
  brandes: BrandLocation[];
  selectedCity: string;
  selectedBrand: string;
  selectedLocation: BrandLocation | null;
  onCityChange: (city: string) => void;
  onBrandChange: (brandId: string) => void;
}

const MapFiltersSection: React.FC<MapFiltersSectionProps> = ({
  brandes,
  selectedCity,
  selectedBrand,
  selectedLocation,
  onCityChange,
  onBrandChange
}) => {
  // Extract unique cities from brand addresses
  const cities = React.useMemo(() => {
    const citySet = new Set<string>();
    brandes.forEach(brand => {
      if (brand.address) {
        // Extract city from address (simple extraction)
        const addressParts = brand.address.split(',').map(part => part.trim());
        if (addressParts.length >= 2) {
          citySet.add(addressParts[addressParts.length - 2]);
        }
      }
    });
    return Array.from(citySet).sort();
  }, [brandes]);

  // Filter brandes by selected city
  const cityBrandes = React.useMemo(() => {
    if (!selectedCity || selectedCity === 'all') return brandes;
    return brandes.filter(brand => 
      brand.address?.toLowerCase().includes(selectedCity.toLowerCase())
    );
  }, [brandes, selectedCity]);

  const handleClearSelection = () => {
    onCityChange('');
    onBrandChange('');
  };

  const handleCityChange = (value: string) => {
    onCityChange(value === 'all' ? '' : value);
  };

  const handleBrandChange = (value: string) => {
    onBrandChange(value === 'all' ? '' : value);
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
          {(selectedCity || selectedBrand) && (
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

          {/* Brand Filter */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">
              Select Specific Brand
            </label>
            <Select 
              value={selectedBrand || 'all'} 
              onValueChange={handleBrandChange}
              disabled={cityBrandes.length === 0}
            >
              <SelectTrigger className="w-full bg-background border-border text-foreground">
                <SelectValue placeholder="Select a brand..." />
              </SelectTrigger>
              <SelectContent className="z-50 bg-popover text-popover-foreground border border-border">
                <SelectItem value="all">All Brandes</SelectItem>
                {cityBrandes.map(brand => (
                  <SelectItem key={brand.id} value={brand.id}>
                    <div className="flex items-center">
                      <Building2 className="w-4 h-4 mr-2 text-primary" />
                      <span className="truncate">{brand.name}</span>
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
            <span className="font-medium text-foreground">{cityBrandes.length}</span> brandes
            {selectedCity && <span> in {selectedCity}</span>}
          </p>
        </div>
      </div>

      {/* Brand Details Panel */}
      {selectedLocation && (
        <BrandDetailsPanel selectedLocation={selectedLocation} />
      )}
    </div>
  );
};

export default MapFiltersSection;
