
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export const useBusinessMembership = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const joinBusinessMutation = useMutation({
    mutationFn: async (businessId: string) => {
      if (!user) throw new Error('User not authenticated.');

      // 1. Get business owner's ID
      const { data: business, error: businessError } = await supabase
        .from('business_locations')
        .select('owner_id')
        .eq('id', businessId)
        .single();
      
      if (businessError || !business) throw new Error('Could not find business information.');

      // 2. Get business owner's email to check for domain match
      const { data: ownerProfile, error: ownerProfileError } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', business.owner_id)
        .single();

      let status: 'accepted' | 'pending' = 'pending';
      
      if (ownerProfileError || !ownerProfile || !ownerProfile.email) {
        console.warn("Could not find business owner's profile information. Request will be pending approval.");
      } else {
        const ownerEmail = ownerProfile.email;
        const userEmail = user.email;

        if (userEmail) {
          try {
            const ownerDomain = ownerEmail.split('@')[1];
            const userDomain = userEmail.split('@')[1];
            if (ownerDomain && userDomain && ownerDomain === userDomain) {
              status = 'accepted';
            }
          } catch (e) {
            console.error("Error parsing email domains", e);
          }
        } else {
            console.warn("Current user email not found. Request will be pending approval.");
        }
      }
      
      const role = 'member';

      // 3. Insert into business_members
      const { error: insertError } = await supabase
        .from('business_members')
        .insert({
          user_id: user.id,
          business_id: businessId,
          role,
          status,
        });

      if (insertError) {
        if (insertError.code === '23505') { // unique constraint violation
            throw new Error('You have already requested to join this business.');
        }
        throw insertError;
      }

      // 4. If accepted, update user profile to 'pro'
      if (status === 'accepted') {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ user_type: 'pro' })
          .eq('id', user.id);
        
        if (profileError) {
            console.error("Failed to upgrade user to 'pro'", profileError);
        }
      }

      return { status };
    },
    onSuccess: (data) => {
      if (data.status === 'accepted') {
        toast({
          title: "Success!",
          description: "You've joined the organization. Your account is now Pro. The page will reload to apply changes.",
        });
      } else {
        toast({
          title: "Request Sent",
          description: "Your request to join the organization has been sent for approval.",
        });
      }
      setTimeout(() => window.location.reload(), 3000);
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return { joinBusinessMutation };
};
