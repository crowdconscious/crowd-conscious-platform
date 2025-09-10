
import React from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface MemberOffer {
  id?: string;
  title: string;
  description: string;
}

interface MemberOffersSectionProps {
  memberOffers: MemberOffer[];
  onAddOffer: () => void;
  onUpdateOffer: (index: number, field: 'title' | 'description', value: string) => void;
  onRemoveOffer: (index: number) => void;
}

const MemberOffersSection: React.FC<MemberOffersSectionProps> = ({
  memberOffers,
  onAddOffer,
  onUpdateOffer,
  onRemoveOffer
}) => {
  return (
    <div className="space-y-4 border-t border-gray-700 pt-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-200">Member Offers</h3>
        <Button
          type="button"
          onClick={onAddOffer}
          className="bg-green-600 hover:bg-green-700 text-white"
          size="sm"
        >
          <Plus size={16} className="mr-2" />
          Add Offer
        </Button>
      </div>
      <p className="text-gray-400 text-sm">Create special offers for conscious community members</p>
      
      <div className="space-y-4">
        {memberOffers.map((offer, index) => (
          <div key={index} className="bg-gray-700 p-4 rounded-lg border border-gray-600">
            <div className="flex items-start justify-between mb-4">
              <h4 className="text-gray-300 font-medium">Offer {index + 1}</h4>
              <Button
                type="button"
                onClick={() => onRemoveOffer(index)}
                variant="outline"
                size="sm"
                className="text-red-400 border-red-400 hover:bg-red-400 hover:text-white"
              >
                <X size={16} />
              </Button>
            </div>
            
            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-gray-300">Offer Title</Label>
                <Input
                  value={offer.title}
                  onChange={(e) => onUpdateOffer(index, 'title', e.target.value)}
                  placeholder="e.g., 15% discount for conscious members"
                  className="bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:border-green-500"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-gray-300">Description</Label>
                <Textarea
                  value={offer.description}
                  onChange={(e) => onUpdateOffer(index, 'description', e.target.value)}
                  placeholder="Describe the offer details..."
                  rows={2}
                  className="bg-gray-600 border-gray-500 text-white placeholder-gray-400 focus:border-green-500"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemberOffersSection;
