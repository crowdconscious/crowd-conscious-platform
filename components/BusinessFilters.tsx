
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Building } from 'lucide-react';
import { BusinessLocation } from '@/types/business';

interface BusinessFiltersProps {
  businesses: BusinessLocation[];
  selectedCity: string;
  selectedBusiness: string;
  onCityChange: (city: string) => void;
  onBusinessChange: (businessId: string) => void;
}

const BusinessFilters: React.FC<BusinessFiltersProps> = ({
  businesses,
  selectedCity,
  selectedBusiness,
  onCityChange,
  onBusinessChange
}) => {
  // Extract unique cities from business addresses with business counts
  const citiesWithCounts = React.useMemo(() => {
    console.log('Extracting cities from businesses:', businesses.map(b => ({ name: b.name, address: b.address })));
    
    const cityMap = new Map<string, number>();
    
    businesses.forEach(business => {
      if (business.address) {
        // More flexible city extraction - try multiple approaches
        let city = '';
        
        // Split by comma and look for city patterns
        const addressParts = business.address.split(',').map(part => part.trim());
        console.log('Address parts for', business.name, ':', addressParts);
        
        if (addressParts.length >= 2) {
          // Try the second to last part (common format: street, city, state/country)
          city = addressParts[addressParts.length - 2];
        } else if (addressParts.length === 1) {
          // If no comma, try to extract city from the whole address
          const address = addressParts[0].toLowerCase();
          if (address.includes('mexico city') || address.includes('ciudad de mexico')) {
            city = 'Mexico City';
          } else if (address.includes('cdmx')) {
            city = 'CDMX';
          } else {
            // Use the whole address as city if it's short enough
            if (address.length < 50) {
              city = addressParts[0];
            }
          }
        }
        
        // Clean up the city name
        city = city.replace(/^\d+\s*/, '') // Remove leading numbers
                   .replace(/^(st|street|ave|avenue|rd|road|blvd|boulevard)\s+/i, '') // Remove street prefixes
                   .trim();
        
        if (city && city.length > 0) {
          console.log('Extracted city for', business.name, ':', city);
          cityMap.set(city, (cityMap.get(city) || 0) + 1);
        } else {
          console.log('Could not extract city for', business.name, 'from address:', business.address);
        }
      }
    });
    
    const result = Array.from(cityMap.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count);
    
    console.log('Final cities with counts:', result);
    return result;
  }, [businesses]);

  // Filter businesses by selected city - use more flexible matching
  const filteredBusinesses = React.useMemo(() => {
    if (!selectedCity || selectedCity === 'all') return businesses;
    
    const filtered = businesses.filter(business => {
      if (!business.address) return false;
      
      const address = business.address.toLowerCase();
      const searchCity = selectedCity.toLowerCase();
      
      // Try multiple matching strategies
      return address.includes(searchCity) ||
             address.includes(searchCity.replace(' ', '')) ||
             (searchCity === 'mexico city' && (address.includes('cdmx') || address.includes('ciudad de mexico'))) ||
             (searchCity === 'cdmx' && address.includes('mexico city'));
    });
    
    console.log('Filtered businesses for city', selectedCity, ':', filtered.map(b => b.name));
    return filtered;
  }, [businesses, selectedCity]);

  const handleCityChange = (value: string) => {
    onCityChange(value === 'all' ? '' : value);
  };

  const handleBusinessChange = (value: string) => {
    onBusinessChange(value === 'all' ? '' : value);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200 space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <MapPin className="w-5 h-5 text-green-600" />
        <h3 className="text-lg font-semibold text-gray-800">Find Locations</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select City ({citiesWithCounts.length} cities available)
          </label>
          <Select value={selectedCity || 'all'} onValueChange={handleCityChange}>
            <SelectTrigger className="w-full text-black">
              <SelectValue placeholder="Choose a city..." />
            </SelectTrigger>
            <SelectContent className="bg-white border border-gray-200 shadow-lg z-50">
              <SelectItem value="all" className="text-black">
                All Cities ({businesses.length} businesses)
              </SelectItem>
              {citiesWithCounts.map(({ city, count }) => (
                <SelectItem key={city} value={city} className="text-black">
                  {city} ({count} business{count !== 1 ? 'es' : ''})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedCity && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Business ({filteredBusinesses.length} available)
            </label>
            <Select value={selectedBusiness || 'all'} onValueChange={handleBusinessChange}>
              <SelectTrigger className="w-full text-black">
                <SelectValue placeholder="Choose a business..." />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200 shadow-lg z-50">
                <SelectItem value="all" className="text-black">
                  All Businesses ({filteredBusinesses.length})
                </SelectItem>
                {filteredBusinesses.map(business => (
                  <SelectItem key={business.id} value={business.id} className="text-black">
                    <div className="flex items-center space-x-2">
                      <Building className="w-3 h-3" />
                      <span>{business.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {citiesWithCounts.length === 0 && (
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm text-gray-500">No registered businesses found</p>
          </div>
        )}

        {selectedCity && filteredBusinesses.length === 0 && (
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <p className="text-sm text-orange-600">
              No businesses found in {selectedCity}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessFilters;
