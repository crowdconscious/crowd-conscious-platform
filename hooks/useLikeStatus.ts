
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useLikeStatus = (postId: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['like-status', postId, user?.id],
    queryFn: async () => {
      if (!user) return { isLiked: false };

      console.log('Checking like status for post:', postId, 'user:', user.id);

      const { data, error } = await supabase
        .from('post_interactions')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', user.id)
        .eq('interaction_type', 'like')
        .maybeSingle(); // Use maybeSingle instead of single to avoid errors when no data found

      if (error) {
        console.error('Error checking like status:', error);
        return { isLiked: false };
      }

      const isLiked = !!data;
      console.log('Like status result:', { postId, isLiked, data });
      
      return { isLiked };
    },
    enabled: !!user && !!postId,
    staleTime: 0, // Always fetch fresh data
    refetchOnWindowFocus: true, // Refetch when window regains focus
  });
};
