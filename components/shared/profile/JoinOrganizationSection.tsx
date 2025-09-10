
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useBrandSearch } from '@/hooks/useBrandSearch';
import { useBrandMembership } from '@/hooks/useBrandMembership';
import { Building, Send, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

const JoinOrganizationSection: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const { data: brandes, isLoading: isSearching } = useBrandSearch(debouncedSearchTerm);
  const { joinBrandMutation } = useBrandMembership();

  const handleJoin = (brandId: string) => {
    joinBrandMutation.mutate(brandId);
  };

  return (
    <div className="space-y-4 border-t border-gray-700 pt-6">
      <h3 className="text-lg font-semibold text-gray-200 flex items-center">
        <Building size={20} className="mr-2" />
        Join an Organization
      </h3>
      <p className="text-gray-400 text-sm">
        Search for your organization to request access. If your email domain matches the owner's, you'll be automatically approved.
      </p>
      <div className="space-y-2">
        <Input
          placeholder="Start typing a brand name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
        />
      </div>

      {isSearching && <p className="text-gray-400">Searching...</p>}

      {debouncedSearchTerm && brandes && brandes.length > 0 && (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {brandes.map((brand) => (
            <div key={brand.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-md">
              <span className="text-white font-medium">{brand.name}</span>
              <Button
                size="sm"
                onClick={() => handleJoin(brand.id)}
                disabled={joinBrandMutation.isPending}
                className="bg-teal-600 hover:bg-teal-700"
              >
                {joinBrandMutation.isPending ? (
                  <Loader2 size={16} className="mr-2 animate-spin" />
                ) : (
                  <Send size={16} className="mr-2" />
                )}
                Request to Join
              </Button>
            </div>
          ))}
        </div>
      )}
      
      {debouncedSearchTerm && !isSearching && brandes?.length === 0 && (
        <p className="text-gray-400 text-center py-4">No brandes found matching your search.</p>
      )}
    </div>
  );
};

export default JoinOrganizationSection;
