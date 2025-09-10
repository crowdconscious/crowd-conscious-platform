
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

export interface BrandProfileData {
  brandName: string;
  brandDescription: string;
  brandType: string;
  phone: string;
  website: string;
  email: string;
  logoUrl: string;
}

export const useBrandProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [brandData, setBrandData] = useState<BrandProfileData>({
    brandName: '',
    brandDescription: '',
    brandType: '',
    phone: '',
    website: '',
    email: '',
    logoUrl: ''
  });

  const handleInputChange = (field: keyof BrandProfileData, value: string) => {
    setBrandData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveBrandProfile = async () => {
    if (!user) return false;

    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!brandData.brandName.trim()) {
        toast({
          title: "Brand Name Required",
          description: "Please provide a brand name.",
          variant: "destructive"
        });
        setIsSubmitting(false);
        return false;
      }

      if (!brandData.email.trim()) {
        toast({
          title: "Email Required",
          description: "Please provide a brand email.",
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
      console.log('👤 Brand profile creation - User type:', { isPro, user_type: profile?.user_type });

      // Update user profile with brand details
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          brand_name: brandData.brandName,
          brand_description: brandData.brandDescription,
          brand_type: brandData.brandType,
          phone_number: brandData.phone,
          email: brandData.email,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (updateError) {
        console.error('Profile update error:', updateError);
        throw updateError;
      }

      // For pro users, automatically create a brand location with approved status
      if (isPro) {
        const { data: existingLocation, error: checkError } = await supabase
          .from('brand_locations')
          .select('id, status')
          .eq('owner_id', user.id)
          .maybeSingle();

        if (checkError) {
          console.error('Error checking existing location:', checkError);
        }

        // Only create if no location exists
        if (!existingLocation) {
          console.log('🏢 Creating brand location for Pro user with approved status');
          
          const { data: newLocation, error: locationError } = await supabase
            .from('brand_locations')
            .insert({
              owner_id: user.id,
              name: brandData.brandName,
              description: brandData.brandDescription,
              email: brandData.email,
              phone: brandData.phone,
              website: brandData.website,
              status: 'approved', // Auto-approve for pro users
              logo_url: brandData.logoUrl || 'Logo PIN.png'
            })
            .select('id')
            .single();

          if (locationError) {
            console.error('Error creating brand location:', locationError);
            toast({
              title: "Profile Saved",
              description: "Brand profile saved. You can add location details later from the dashboard.",
              variant: "default"
            });
          } else {
            console.log('✅ Brand location created successfully for pro user with approved status');
            
            // Ensure the owner is added as a member with owner role (the trigger should handle this)
            const { error: memberError } = await supabase
              .from('brand_members')
              .upsert({
                user_id: user.id,
                brand_id: newLocation.id,
                role: 'owner',
                status: 'accepted',
                can_create_polls: true,
                can_apply_for_certifications: true,
                can_post_as_org: true
              }, {
                onConflict: 'user_id,brand_id'
              });

            if (memberError) {
              console.warn('Error ensuring owner membership:', memberError);
            }

            toast({
              title: "Organization Ready!",
              description: "Your brand profile has been created and approved! You can now manage your organization and invite team members.",
            });
          }
        } else if (existingLocation.status !== 'approved') {
          // If location exists but isn't approved, approve it for pro users
          const { error: approveError } = await supabase
            .from('brand_locations')
            .update({ status: 'approved' })
            .eq('id', existingLocation.id);

          if (approveError) {
            console.error('Error approving existing location:', approveError);
          } else {
            toast({
              title: "Organization Approved!",
              description: "Your existing brand location has been approved! You can now manage your organization.",
            });
          }
        } else {
          toast({
            title: "Organization Already Ready!",
            description: "Your brand profile is complete and your organization is ready to go!",
          });
        }
      } else {
        toast({
          title: "Profile Saved!",
          description: "Your brand profile has been saved. You can now apply for certifications! Upgrade to Pro to unlock organization features.",
        });
      }

      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['user-brandes'] });
      queryClient.invalidateQueries({ queryKey: ['user-brand-status'] });
      queryClient.invalidateQueries({ queryKey: ['brand-admin-data'] });
      queryClient.invalidateQueries({ queryKey: ['brand-management-status'] });
      queryClient.invalidateQueries({ queryKey: ['admin-brandes'] });

      setIsSubmitting(false);
      return true;
    } catch (error) {
      console.error('Error saving brand profile:', error);
      toast({
        title: "Error",
        description: "Failed to save brand profile. Please try again.",
        variant: "destructive"
      });
      setIsSubmitting(false);
      return false;
    }
  };

  return {
    brandData,
    isSubmitting,
    handleInputChange,
    saveBrandProfile
  };
};
