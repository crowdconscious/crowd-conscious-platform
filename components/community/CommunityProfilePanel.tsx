'use client'

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  SettingsIcon, 
  SaveIcon, 
  CameraIcon, 
  EditIcon,
  XIcon,
  CheckIcon 
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import CommunityLogoUpload from './CommunityLogoUpload';
import LocationAutocomplete from '@/components/shared/map/LocationAutocomplete';

interface CommunityProfilePanelProps {
  communityId: string;
  userRole: { role: 'founder' | 'admin' | 'validator' | 'member' } | null;
}

interface CommunityData {
  id: string;
  name: string;
  description: string;
  logo_url?: string | null;
  image_url?: string | null;
  website_url?: string | null;
  location_address?: string | null;
  core_values: string[];
  member_count: number;
  created_at: string;
}

const CommunityProfilePanel: React.FC<CommunityProfilePanelProps> = ({
  communityId,
  userRole
}) => {
  const [community, setCommunity] = useState<CommunityData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    website_url: '',
    location_address: ''
  });

  const isAdmin = userRole?.role === 'founder' || userRole?.role === 'admin';

  useEffect(() => {
    loadCommunityData();
  }, [communityId]);

  const loadCommunityData = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('communities')
        .select(`
          id,
          name,
          description,
          core_values,
          member_count,
          created_at
        `)
        .eq('id', communityId)
        .single();

      console.log('Community data loaded:', data);
      console.log('Community load error:', error);

      if (error) throw error;

      // Set community data with actual database values
      setCommunity({
        ...data,
        logo_url: null,
        image_url: null, 
        website_url: null,
        location_address: null
      });
      setEditForm({
        name: data.name || '',
        description: data.description || '',
        website_url: '',
        location_address: ''
      });
    } catch (error: any) {
      console.error('Error loading community:', error);
      toast.error('Failed to load community data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    console.log('🚀 Saving community profile changes...');

    if (!community) {
      console.error('❌ No community data available');
      toast.error('No community data available');
      return;
    }

    // Validate required fields
    if (!editForm.name.trim()) {
      console.error('❌ Name validation failed');
      toast.error('Community name is required');
      return;
    }

    if (!editForm.description.trim()) {
      console.error('❌ Description validation failed');
      toast.error('Community description is required');
      return;
    }

    console.log('✅ Validation passed, starting save...');
    setIsSaving(true);
    
    try {
      // Update all fields now that we've fixed the database
      const updateData: any = {
        name: editForm.name.trim(),
        description: editForm.description.trim()
      };

      // Re-enabled since columns DO exist in database
      if (editForm.website_url?.trim()) {
        updateData.website_url = editForm.website_url.trim();
      }
      if (editForm.location_address?.trim()) {
        updateData.location_address = editForm.location_address.trim();
      }

      console.log('📤 Updating fields:', Object.keys(updateData));

      // Direct update by community ID (bypassing auth.uid() issues)
      const { data: updateResult, error } = await supabase
        .from('communities')
        .update(updateData)
        .eq('id', communityId)
        .select('id, name, description, website_url, location_address, creator_id');

      console.log('📥 Database response received');

      if (error) {
        console.error('❌ Supabase update error:', error);
        console.error('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        console.error('🔍 Debugging info:', {
          communityId,
          updateData,
          errorCode: error.code,
          possibleIssue: error.message.includes('column') ? 'Missing database column' : 
                        error.message.includes('permission') ? 'Permission denied' :
                        error.message.includes('policy') ? 'RLS policy blocking' : 'Unknown issue'
        });
        toast.error(`Database error: ${error.message}`);
        return; // Don't throw, just return to prevent form reset
      }

      // Check if the update actually returned data
      if (!updateResult || updateResult.length === 0) {
        console.error('❌ Update returned no data - community may not exist or update failed silently');
        toast.error('Update failed - no data returned from database');
        return;
      }

      // Verify the data was actually updated
      const updatedCommunity = updateResult[0];
      
      // Check if our fields were actually saved
      const fieldsToCheck = ['name', 'description', 'website_url', 'location_address'];
      const failedFields = [];
      
      // Check if our fields were actually saved
      fieldsToCheck.forEach(field => {
        if (updateData[field] && updatedCommunity[field] !== updateData[field]) {
          failedFields.push(field);
        }
      });
      
      if (failedFields.length > 0) {
        console.error('❌ Some fields failed to save:', failedFields);
        toast.error(`Failed to save: ${failedFields.join(', ')}. Database columns may not exist.`);
        return;
      }

      console.log('✅ Update successful!');

      // Update local state with the actual data returned from database
      setCommunity(prev => prev ? {
        ...prev,
        ...updatedCommunity
      } : null);

      // Update the form state with what was actually saved to the database
      setEditForm(prev => ({
        ...prev,
        name: updatedCommunity.name || '',
        description: updatedCommunity.description || '',
        website_url: updatedCommunity.website_url || '',
        location_address: updatedCommunity.location_address || ''
      }));

      setIsEditing(false);
      toast.success('Community profile updated successfully!');
      
      console.log('✅ Save completed, form updated with saved data');
      
    } catch (error: any) {
      console.error('💥 Unexpected error:', error);
      toast.error(`Unexpected error: ${error.message}`);
    } finally {
      console.log('🏁 Setting isSaving to false');
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (!community) return;
    
    setEditForm({
      name: community.name || '',
      description: community.description || '',
      website_url: community.website_url || '',
      location_address: community.location_address || ''
    });
    setIsEditing(false);
  };

  const handleLogoChange = async (logoUrl: string | null) => {
    // Update local state immediately for UI feedback
    setCommunity(prev => prev ? { ...prev, logo_url: logoUrl } : null);
    
    // Save to database
    try {
      const { error } = await supabase
        .from('communities')
        .update({ logo_url: logoUrl })
        .eq('id', communityId);
        
      if (error) {
        console.error('Error saving logo:', error);
        toast.error('Failed to save logo');
        // Revert local state on error
        setCommunity(prev => prev ? { ...prev, logo_url: community?.logo_url || null } : null);
      } else {
        toast.success('Logo updated successfully!');
      }
    } catch (error: any) {
      console.error('Error saving logo:', error);
      toast.error('Failed to save logo');
      // Revert local state on error
      setCommunity(prev => prev ? { ...prev, logo_url: community?.logo_url || null } : null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Community not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <SettingsIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Community Profile</h2>
            <p className="text-gray-600">Manage your community's information and branding</p>
          </div>
        </div>

        {isAdmin && !isEditing && (
          <Button onClick={() => {
            console.log('🖊️ Edit Profile clicked, setting isEditing to true');
            setIsEditing(true);
          }} className="flex items-center gap-2">
            <EditIcon className="h-4 w-4" />
            Edit Profile
          </Button>
        )}

        {isEditing && (
          <div className="flex gap-2">
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="flex items-center gap-2"
            >
              {isSaving ? (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <CheckIcon className="h-4 w-4" />
              )}
              Save Changes
            </Button>
            <Button 
              variant="outline" 
              onClick={handleCancel}
              className="flex items-center gap-2"
            >
              <XIcon className="h-4 w-4" />
              Cancel
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Community Name</Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter community name"
                />
              ) : (
                <p className="mt-1 text-lg font-medium">{community.name}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              {isEditing ? (
                <Textarea
                  id="description"
                  value={editForm.description}
                  onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your community"
                  rows={4}
                />
              ) : (
                <p className="mt-1 text-gray-700">{community.description || 'No description provided'}</p>
              )}
            </div>

            <div>
              <Label htmlFor="website">Website</Label>
              {isEditing ? (
                <Input
                  id="website"
                  value={editForm.website_url}
                  onChange={(e) => setEditForm(prev => ({ ...prev, website_url: e.target.value }))}
                  placeholder="https://example.com"
                  type="url"
                />
              ) : (
                <p className="mt-1">
                  {community.website_url ? (
                    <a 
                      href={community.website_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {community.website_url}
                    </a>
                  ) : (
                    <span className="text-gray-500">No website provided</span>
                  )}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="location">Location</Label>
              {isEditing ? (
                <LocationAutocomplete
                  onLocationSelect={(locationData) => setEditForm(prev => ({ 
                    ...prev, 
                    location_address: locationData.address 
                  }))}
                  placeholder="Enter community location"
                  defaultValue={editForm.location_address}
                />
              ) : (
                <p className="mt-1">{community.location_address || 'No location provided'}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Visual Branding */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CameraIcon className="h-5 w-5" />
              Visual Branding
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Logo Upload */}
            <div>
              <Label className="text-sm font-medium mb-3 block">Community Logo</Label>
              <CommunityLogoUpload
                currentLogoUrl={community.logo_url || null}
                onLogoChange={handleLogoChange}
                communityId={communityId}
                disabled={!isEditing}
                size="lg"
              />
              {!isAdmin && (
                <p className="text-xs text-gray-500 mt-2">
                  Only community admins can update the logo
                </p>
              )}
            </div>

            {/* Cover Image Info */}
            <div>
              <Label className="text-sm font-medium mb-3 block">Cover Image</Label>
              {community.image_url ? (
                <div className="space-y-2">
                  <img
                    src={community.image_url}
                    alt="Community cover"
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                  <p className="text-xs text-gray-500">
                    Cover image is set. Use the Media tab to manage community images.
                  </p>
                </div>
              ) : (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <CameraIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No cover image set</p>
                  <p className="text-xs text-gray-400">Use the Media tab to upload images</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Community Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Community Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-400">{community.member_count}</div>
              <div className="text-sm text-gray-300">Members</div>
            </div>
            <div className="text-center p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="text-2xl font-bold text-green-400">{community.core_values.length}</div>
              <div className="text-sm text-gray-300">Core Values</div>
            </div>
            <div className="text-center p-4 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-400">
                {new Date(community.created_at).toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-300">Created</div>
            </div>
            <div className="text-center p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg">
              <div className="text-2xl font-bold text-orange-400">
                {Math.floor((Date.now() - new Date(community.created_at).getTime()) / (1000 * 60 * 60 * 24))}
              </div>
              <div className="text-sm text-gray-300">Days Active</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Permissions Notice */}
      {!isAdmin && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-amber-100 p-2 rounded-lg">
                <SettingsIcon className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h4 className="font-medium text-amber-800">Limited Access</h4>
                <p className="text-sm text-amber-700">
                  Only community founders and admins can edit the community profile.
                  Contact a community admin if you need to make changes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CommunityProfilePanel;
