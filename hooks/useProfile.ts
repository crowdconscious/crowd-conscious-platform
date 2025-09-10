
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface ProfileData {
  full_name: string;
  email: string;
  phone_number: string;
  user_type: 'free' | 'pro';
  avatar_url: string;
  business_name: string;
  business_type: string;
  business_description: string;
  address: string;
  city: string;
  postal_code: string;
  interests: string[];
}

const initialProfileData: ProfileData = {
    full_name: '',
    email: '',
    phone_number: '',
    user_type: 'free',
    avatar_url: '',
    business_name: '',
    business_type: '',
    business_description: '',
    address: '',
    city: '',
    postal_code: '',
    interests: [],
};


export const useProfile = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const [profileData, setProfileData] = useState<ProfileData>(initialProfileData);

    const { data: fetchedProfile, isLoading: isLoadingProfile, error: fetchError } = useQuery({
        queryKey: ['profile', user?.id],
        queryFn: async () => {
            if (!user) return null;
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (error && error.code !== 'PGRST116') { // PGRST116: 'single' row not found
                console.error("Error fetching profile:", error);
                throw error;
            }
            return data;
        },
        enabled: !!user,
    });

    useEffect(() => {
        if (user && fetchedProfile) {
            setProfileData({
                full_name: fetchedProfile.full_name || '',
                email: fetchedProfile.email || user.email || '',
                phone_number: fetchedProfile.phone_number || '',
                user_type: fetchedProfile.user_type === 'pro' ? 'pro' : 'free',
                avatar_url: fetchedProfile.avatar_url || '',
                business_name: fetchedProfile.business_name || '',
                business_type: fetchedProfile.business_type || '',
                business_description: fetchedProfile.business_description || '',
                address: fetchedProfile.address || '',
                city: fetchedProfile.city || '',
                postal_code: fetchedProfile.postal_code || '',
                interests: fetchedProfile.interests || [],
            });
        } else if (user) {
            setProfileData(prev => ({ ...initialProfileData, email: user.email || '' }));
        }
    }, [fetchedProfile, user]);

    const handleInputChange = (field: keyof ProfileData, value: string | string[]) => {
        setProfileData(prev => ({ ...prev, [field]: value }));
    };

    const updateProfileMutation = useMutation({
        mutationFn: async (updatedData: ProfileData) => {
            if (!user) throw new Error("User not authenticated");

            const { error } = await supabase
                .from('profiles')
                .update({ ...updatedData, updated_at: new Date().toISOString() })
                .eq('id', user.id);
            
            if (error) throw error;
        },
        onSuccess: () => {
            toast({ title: "Profile Updated", description: "Your profile has been successfully updated." });
            queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
        },
        onError: (error: any) => {
            toast({ title: "Update Failed", description: error.message, variant: 'destructive' });
        }
    });

    return {
        profileData,
        isLoadingProfile,
        fetchError,
        handleInputChange,
        updateProfile: updateProfileMutation.mutate,
        isUpdating: updateProfileMutation.isPending,
    };
};
