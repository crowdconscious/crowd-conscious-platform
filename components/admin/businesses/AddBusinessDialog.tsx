
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { geocodeAddress } from '@/utils/geocodingUtils';
import { Plus } from 'lucide-react';
import AddressAutocomplete from '@/components/forms/AddressAutocomplete';

const AddBusinessDialog = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newBusiness, setNewBusiness] = useState({
    name: '',
    description: '',
    streetNumber: '',
    streetName: '',
    city: '',
    postalCode: '',
    email: '',
    phone: '',
    website: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setNewBusiness(prev => ({ ...prev, [field]: value }));
  };

  const handleAddressSelect = (place: google.maps.places.PlaceResult) => {
    console.log('Admin - Address selected from autocomplete:', place);
  };

  const addBusinessMutation = useMutation({
    mutationFn: async (businessData: any) => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Admin user not found');

      const fullAddress = `${businessData.streetNumber} ${businessData.streetName}, ${businessData.city}, ${businessData.postalCode}`.trim();
      
      let coordinates = null;
      try {
        coordinates = await geocodeAddress(fullAddress);
      } catch (error) {
        console.warn('Geocoding failed:', error);
      }

      const { error } = await supabase
        .from('business_locations')
        .insert({
          owner_id: user.id,
          name: businessData.name,
          description: businessData.description,
          address: fullAddress,
          email: businessData.email,
          phone: businessData.phone,
          website: businessData.website,
          latitude: coordinates?.lat || null,
          longitude: coordinates?.lng || null,
          status: 'approved'
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-businesses'] });
      queryClient.invalidateQueries({ queryKey: ['approved-businesses'] });
      setIsAddDialogOpen(false);
      setNewBusiness({
        name: '', description: '', streetNumber: '', streetName: '', city: '', postalCode: '', email: '', phone: '', website: ''
      });
      toast({
        title: "Success",
        description: "Business location added successfully with automatic coordinates",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to add business location: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleAddBusiness = () => {
    if (!newBusiness.name || !newBusiness.streetNumber || !newBusiness.streetName || !newBusiness.city || !newBusiness.postalCode) {
      toast({
        title: "Validation Error",
        description: "Name and complete address (street number, street name, city, postal code) are required fields",
        variant: "destructive",
      });
      return;
    }
    addBusinessMutation.mutate(newBusiness);
  };

  return (
    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Business
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Add New Business Location</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Business Name *</Label>
              <Input
                value={newBusiness.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter business name"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Email</Label>
              <Input
                value={newBusiness.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="business@example.com"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-300">Business Address</h4>
            
            {/* Address Autocomplete for Admin */}
            <div className="bg-gray-700/50 rounded-lg p-4">
              <AddressAutocomplete 
                locationData={newBusiness}
                onInputChange={handleInputChange}
                onAddressSelect={handleAddressSelect}
              />
            </div>

            {/* Manual Address Fields */}
            <div className="bg-gray-700/30 rounded-lg p-4">
              <h5 className="text-md font-medium text-gray-300 mb-3">Address Details</h5>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">Street Number *</Label>
                  <Input
                    value={newBusiness.streetNumber}
                    onChange={(e) => handleInputChange('streetNumber', e.target.value)}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="123"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label className="text-gray-300">Street Name *</Label>
                  <Input
                    value={newBusiness.streetName}
                    onChange={(e) => handleInputChange('streetName', e.target.value)}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="Main Street"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-300">City *</Label>
                  <Input
                    value={newBusiness.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="Enter city"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Postal Code *</Label>
                  <Input
                    value={newBusiness.postalCode}
                    onChange={(e) => handleInputChange('postalCode', e.target.value.toUpperCase())}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="A1A 1A1"
                    maxLength={10}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Phone</Label>
              <Input
                value={newBusiness.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Phone number"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Website</Label>
              <Input
                value={newBusiness.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Website URL"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300">Description</Label>
            <Textarea
              value={newBusiness.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="bg-gray-700 border-gray-600 text-white"
              placeholder="Business description"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="border-gray-600 text-gray-300">
            Cancel
          </Button>
          <Button onClick={handleAddBusiness} className="bg-green-600 hover:bg-green-700" disabled={addBusinessMutation.isPending}>
            {addBusinessMutation.isPending ? 'Adding...' : 'Add Business'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddBusinessDialog;
