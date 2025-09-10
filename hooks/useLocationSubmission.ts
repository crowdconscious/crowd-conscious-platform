
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { LocationData, LocationSubmissionData } from '@/types/location';
import { buildFullAddress } from '@/utils/locationValidation';

export const useLocationSubmission = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLocation = async (
    locationData: LocationData, 
    coordinates: { lat: number; lng: number } | null
  ) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to add a business location.",
        variant: "destructive"
      });
      return false;
    }

    setIsSubmitting(true);

    try {
      console.log('🚀 Starting location submission for user:', user.id);

      // Check if user has existing business location
      const { data: existingLocation, error: checkError } = await supabase
        .from('business_locations')
        .select('id, name, status, latitude, longitude')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (checkError) {
        console.error('❌ Error checking existing location:', checkError);
        throw new Error('Failed to check existing business location');
      }

      console.log('🔍 Existing location check result:', existingLocation);

      // Get user profile to check if they're pro
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('❌ Error fetching profile:', profileError);
        throw new Error('Failed to fetch user profile');
      }

      const isPro = profile?.user_type === 'pro';
      console.log('👤 User profile:', { isPro, user_type: profile?.user_type });

      const locationInsertData: LocationSubmissionData = {
        owner_id: user.id,
        name: locationData.name,
        description: locationData.description,
        address: buildFullAddress(locationData),
        phone: locationData.phone,
        website: locationData.website,
        email: locationData.email,
        latitude: coordinates?.lat || null,
        longitude: coordinates?.lng || null,
        status: isPro ? 'approved' : 'pending',
        logo_url: 'Logo PIN.png'
      };

      console.log('📝 Location data to submit:', locationInsertData);

      if (existingLocation) {
        console.log('🔄 Updating existing location:', existingLocation.id);
        
        // Update existing location
        const { error: updateError } = await supabase
          .from('business_locations')
          .update({
            ...locationInsertData,
            status: isPro ? 'approved' : existingLocation.status // Ensure Pro users get approved status
          })
          .eq('id', existingLocation.id);

        if (updateError) {
          console.error('❌ Database error during update:', updateError);
          throw new Error('Failed to update business location');
        }

        console.log('✅ Business location updated successfully');

        toast({
          title: isPro ? "Location Updated & Approved!" : "Location Updated",
          description: isPro 
            ? "Your business location has been updated and is now live on the map!"
            : "Your business location has been updated and is under review.",
        });

        // Refresh queries for updated location
        console.log('🔄 Refreshing map data after update...');
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['approved-businesses'] }),
          queryClient.invalidateQueries({ queryKey: ['user-businesses'] }),
          queryClient.invalidateQueries({ queryKey: ['business-management-status'] }),
          queryClient.invalidateQueries({ queryKey: ['admin-businesses'] })
        ]);

        // Force immediate refetch
        await queryClient.refetchQueries({ 
          queryKey: ['approved-businesses'],
          type: 'active'
        });

        console.log('✅ Map data refreshed');

      } else {
        console.log('🆕 Creating new location with status:', isPro ? 'approved' : 'pending');
        
        // Create new location
        const { data: newLocation, error: insertError } = await supabase
          .from('business_locations')
          .insert(locationInsertData)
          .select('id')
          .single();

        if (insertError) {
          console.error('❌ Database error during insert:', insertError);
          
          if (insertError.code === '23505') {
            toast({
              title: "Location Already Exists",
              description: "It looks like you already have a business location. Try refreshing the page.",
              variant: "destructive"
            });
          } else {
            throw new Error('Failed to create business location');
          }
          return false;
        }

        console.log('✅ Business location created successfully:', newLocation.id);

        toast({
          title: "Success!",
          description: isPro 
            ? "Your business location has been added and is now live on the map!"
            : "Your business location has been submitted for review."
        });

        // Refresh queries for new location - including admin queries
        console.log('🔄 Refreshing queries after creation...');
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['approved-businesses'] }),
          queryClient.invalidateQueries({ queryKey: ['user-businesses'] }),
          queryClient.invalidateQueries({ queryKey: ['business-management-status'] }),
          queryClient.invalidateQueries({ queryKey: ['admin-businesses'] })
        ]);

        // Force immediate refetch
        await queryClient.refetchQueries({ 
          queryKey: ['approved-businesses'],
          type: 'active'
        });

        console.log('✅ Queries refreshed after creation');
      }

      setIsSubmitting(false);
      return true;
    } catch (error) {
      console.error('❌ Error in location submission:', error);
      
      let errorMessage = "Failed to add business location. Please try again.";
      
      if (error instanceof Error) {
        if (error.message.includes('authentication') || error.message.includes('profile')) {
          errorMessage = "Authentication error. Please log out and log back in.";
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = "Network error. Please check your connection and try again.";
        }
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
      
      setIsSubmitting(false);
      return false;
    }
  };

  return {
    isSubmitting,
    submitLocation
  };
};
