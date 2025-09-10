
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

export interface BusinessProfileData {
  businessName: string;
  businessDescription: string;
  businessType: string;
  phone: string;
  website: string;
  email: string;
  logoUrl: string;
}

export const useBusinessProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [businessData, setBusinessData] = useState<BusinessProfileData>({
    businessName: '',
    businessDescription: '',
    businessType: '',
    phone: '',
    website: '',
    email: '',
    logoUrl: ''
  });

  const handleInputChange = (field: keyof BusinessProfileData, value: string) => {
    setBusinessData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveBusinessProfile = async () => {
    if (!user) return false;

    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!businessData.businessName.trim()) {
        toast({
          title: "Business Name Required",
          description: "Please provide a business name.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return false;
      }

      if (!businessData.email.trim()) {
        toast({
          title: "Email Required",
          description: "Please provide a business email.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return false;
      }

      // Get user profile to check if they're pro
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching user profile:', profileError);
        throw profileError;
      }

      const isPro = profile?.user_type === 'pro';
      console.log('👤 Business profile creation - User type:', { isPro, user_type: profile?.user_type });

      // Update user profile with business details
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          business_name: businessData.businessName,
          business_description: businessData.businessDescription,
          business_type: businessData.businessType,
          phone_number: businessData.phone,
          email: businessData.email,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateError) {
        console.error('Profile update error:', updateError);
        throw updateError;
      }

      // For pro users, automatically create a business location with approved status
      if (isPro) {
        const { data: existingLocation, error: checkError } = await supabase
          .from('business_locations')
          .select('id, status')
          .eq('owner_id', user.id)
          .maybeSingle();

        if (checkError) {
          console.error('Error checking existing location:', checkError);
        }

        // Only create if no location exists
        if (!existingLocation) {
          console.log('🏢 Creating business location for Pro user with approved status');
          
          const { data: newLocation, error: locationError } = await supabase
            .from('business_locations')
            .insert({
              owner_id: user.id,
              name: businessData.businessName,
              description: businessData.businessDescription,
              email: businessData.email,
              phone: businessData.phone,
              website: businessData.website,
              status: 'approved', // Auto-approve for pro users
              logo_url: businessData.logoUrl || 'Logo PIN.png'
            })
            .select('id')
            .single();

          if (locationError) {
            console.error('Error creating business location:', locationError);
            toast({
              title: "Profile Saved",
              description: "Business profile saved. You can add location details later from the dashboard.",
              variant: "default"
            });
          } else {
            console.log('✅ Business location created successfully for pro user with approved status');
            
            // Ensure the owner is added as a member with owner role (the trigger should handle this)
            const { error: memberError } = await supabase
              .from('business_members')
              .upsert({
                user_id: user.id,
                business_id: newLocation.id,
                role: 'owner',
                status: 'accepted',
                can_create_polls: true,
                can_apply_for_certifications: true,
                can_post_as_org: true
              }, {
                onConflict: 'user_id,business_id'
              });

            if (memberError) {
              console.warn('Error ensuring owner membership:', memberError);
            }

            toast({
              title: "Organization Ready!",
              description: "Your business profile has been created and approved! You can now manage your organization and invite team members.",
            });
          }
        } else if (existingLocation.status !== 'approved') {
          // If location exists but isn't approved, approve it for pro users
          const { error: approveError } = await supabase
            .from('business_locations')
            .update({ status: 'approved' })
            .eq('id', existingLocation.id);

          if (approveError) {
            console.error('Error approving existing location:', approveError);
          } else {
            toast({
              title: "Organization Approved!",
              description: "Your existing business location has been approved! You can now manage your organization.",
            });
          }
        } else {
          toast({
            title: "Organization Already Ready!",
            description: "Your business profile is complete and your organization is ready to go!",
          });
        }
      } else {
        toast({
          title: "Profile Saved!",
          description: "Your business profile has been saved. You can now apply for certifications! Upgrade to Pro to unlock organization features.",
        });
      }

      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['user-businesses'] });
      queryClient.invalidateQueries({ queryKey: ['user-business-status'] });
      queryClient.invalidateQueries({ queryKey: ['business-admin-data'] });
      queryClient.invalidateQueries({ queryKey: ['business-management-status'] });
      queryClient.invalidateQueries({ queryKey: ['admin-businesses'] });

      setIsSubmitting(false);
      return true;
    } catch (error) {
      console.error('Error saving business profile:', error);
      toast({
        title: "Error",
        description: "Failed to save business profile. Please try again.",
        variant: "destructive"
      });
      setIsSubmitting(false);
      return false;
    }
  };

  return {
    businessData,
    isSubmitting,
    handleInputChange,
    saveBusinessProfile
  };
};
