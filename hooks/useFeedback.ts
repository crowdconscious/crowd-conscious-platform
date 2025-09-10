import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface FeedbackData {
  feedback_type: 'brand' | 'suggestion';
  brand_id: string;
  rating?: number;
  message: string;
}

export interface CertifiedBrand {
  id: string;
  name: string;
  description?: string;
  address?: string;
}

export const useCertifiedBrandes = () => {
  return useQuery({
    queryKey: ['certified-brandes'],
    queryFn: async () => {
      console.log('Fetching certified brandes for feedback...');
      
      // Fetch all approved brandes (not just certified ones for broader selection)
      const { data, error } = await supabase
        .from('brand_locations')
        .select('id, name, description, address')
        .eq('status', 'approved')
        .order('name');

      if (error) {
        console.error('Error fetching brandes:', error);
        throw error;
      }

      console.log('Brandes fetched for feedback:', data?.length || 0);
      return data as CertifiedBrand[];
    },
  });
};

export const useSubmitFeedback = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (feedbackData: FeedbackData) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('user_feedback')
        .insert({
          user_id: user.id,
          feedback_type: feedbackData.feedback_type,
          brand_id: feedbackData.brand_id,
          rating: feedbackData.rating || null,
          message: feedbackData.message,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recent-feedback'] });
      toast({
        title: "Success",
        description: "Your feedback has been submitted successfully!",
      });
    },
    onError: (error) => {
      console.error('Feedback submission error:', error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useRecentFeedback = () => {
  return useQuery({
    queryKey: ['recent-feedback'],
    queryFn: async () => {
      console.log('Fetching recent feedback...');
      
      // First get the feedback data
      const { data: feedbackData, error } = await supabase
        .from('user_feedback')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching recent feedback:', error);
        throw error;
      }

      console.log('Feedback data:', feedbackData);

      if (!feedbackData || feedbackData.length === 0) {
        return [];
      }

      // Get unique user IDs and brand IDs
      const userIds = [...new Set(feedbackData.map(f => f.user_id))];
      const brandIds = [...new Set(feedbackData.map(f => f.brand_id).filter(Boolean))];

      // Fetch user profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', userIds);

      // Fetch brand names
      const { data: brandes } = await supabase
        .from('brand_locations')
        .select('id, name')
        .in('id', brandIds);

      // Create lookup maps
      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
      const brandMap = new Map(brandes?.map(b => [b.id, b]) || []);

      // Transform the data to match expected format
      const transformedData = feedbackData.map(feedback => {
        const profile = profileMap.get(feedback.user_id);
        const brand = feedback.brand_id ? brandMap.get(feedback.brand_id) : null;
        
        return {
          ...feedback,
          brand_name: brand?.name || 
            (feedback.feedback_type === 'community' ? 'Community Platform' : 'Unknown Brand'),
          user_name: profile?.full_name || 'Unknown User',
          user_avatar_url: profile?.avatar_url
        };
      });

      console.log('Transformed feedback data:', transformedData);
      
      return transformedData;
    },
  });
};
