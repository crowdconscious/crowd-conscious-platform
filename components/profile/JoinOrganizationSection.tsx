
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useBusinessSearch } from '@/hooks/useBusinessSearch';
import { useBusinessMembership } from '@/hooks/useBusinessMembership';
import { Building, Send, Loader2 } from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

const JoinOrganizationSection: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const { data: businesses, isLoading: isSearching } = useBusinessSearch(debouncedSearchTerm);
  const { joinBusinessMutation } = useBusinessMembership();

  const handleJoin = (businessId: string) => {
    joinBusinessMutation.mutate(businessId);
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
          placeholder="Start typing a business name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-green-500"
        />
      </div>

      {isSearching && <p className="text-gray-400">Searching...</p>}

      {debouncedSearchTerm && businesses && businesses.length > 0 && (
        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {businesses.map((business) => (
            <div key={business.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-md">
              <span className="text-white font-medium">{business.name}</span>
              <Button
                size="sm"
                onClick={() => handleJoin(business.id)}
                disabled={joinBusinessMutation.isPending}
                className="bg-teal-600 hover:bg-teal-700"
              >
                {joinBusinessMutation.isPending ? (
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
      
      {debouncedSearchTerm && !isSearching && businesses?.length === 0 && (
        <p className="text-gray-400 text-center py-4">No businesses found matching your search.</p>
      )}
    </div>
  );
};

export default JoinOrganizationSection;
