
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

const AddBrandDialog = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newBrand, setNewBrand] = useState({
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
    setNewBrand(prev => ({ ...prev, [field]: value }));
  };

  const handleAddressSelect = (place: google.maps.places.PlaceResult) => {
    console.log('Admin - Address selected from autocomplete:', place);
  };

  const addBrandMutation = useMutation({
    mutationFn: async (brandData: any) => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Admin user not found');

      const fullAddress = `${brandData.streetNumber} ${brandData.streetName}, ${brandData.city}, ${brandData.postalCode}`.trim();
      
      let coordinates = null;
      try {
        coordinates = await geocodeAddress(fullAddress);
      } catch (error) {
        console.warn('Geocoding failed:', error);
      }

      const { error } = await supabase
        .from('brand_locations')
        .insert({
          owner_id: user.id,
          name: brandData.name,
          description: brandData.description,
          address: fullAddress,
          email: brandData.email,
          phone: brandData.phone,
          website: brandData.website,
          latitude: coordinates?.lat || null,
          longitude: coordinates?.lng || null,
          status: 'approved'
        });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brandes'] });
      queryClient.invalidateQueries({ queryKey: ['approved-brandes'] });
      setIsAddDialogOpen(false);
      setNewBrand({
        name: '', description: '', streetNumber: '', streetName: '', city: '', postalCode: '', email: '', phone: '', website: ''
      });
      toast({
        title: "Success",
        description: "Brand location added successfully with automatic coordinates",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to add brand location: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleAddBrand = () => {
    if (!newBrand.name || !newBrand.streetNumber || !newBrand.streetName || !newBrand.city || !newBrand.postalCode) {
      toast({
        title: "Validation Error",
        description: "Name and complete address (street number, street name, city, postal code) are required fields",
        variant: "destructive",
      });
      return;
    }
    addBrandMutation.mutate(newBrand);
  };

  return (
    <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Brand
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Add New Brand Location</DialogTitle>
        </DialogHeader>
        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Brand Name *</Label>
              <Input
                value={newBrand.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter brand name"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Email</Label>
              <Input
                value={newBrand.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="brand@example.com"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-300">Brand Address</h4>
            
            {/* Address Autocomplete for Admin */}
            <div className="bg-gray-700/50 rounded-lg p-4">
              <AddressAutocomplete 
                locationData={newBrand}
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
                    value={newBrand.streetNumber}
                    onChange={(e) => handleInputChange('streetNumber', e.target.value)}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="123"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label className="text-gray-300">Street Name *</Label>
                  <Input
                    value={newBrand.streetName}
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
                    value={newBrand.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="bg-gray-700 border-gray-600 text-white"
                    placeholder="Enter city"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-300">Postal Code *</Label>
                  <Input
                    value={newBrand.postalCode}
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
                value={newBrand.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Phone number"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Website</Label>
              <Input
                value={newBrand.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Website URL"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300">Description</Label>
            <Textarea
              value={newBrand.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="bg-gray-700 border-gray-600 text-white"
              placeholder="Brand description"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="border-gray-600 text-gray-300">
            Cancel
          </Button>
          <Button onClick={handleAddBrand} className="bg-green-600 hover:bg-green-700" disabled={addBrandMutation.isPending}>
            {addBrandMutation.isPending ? 'Adding...' : 'Add Brand'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddBrandDialog;
