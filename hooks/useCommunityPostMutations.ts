
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export const useCommunityPostMutations = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createPostMutation = useMutation({
    mutationFn: async ({ content, post_type, external_link }: { content: string; post_type: string; external_link?: string }) => {
      if (!user) throw new Error('Must be logged in to post');

      const { error } = await supabase
        .from('community_posts')
        .insert({
          user_id: user.id,
          content,
          post_type,
          external_link
        });

      if (error) throw error;
    },
    onMutate: () => setIsSubmitting(true),
    onSettled: () => setIsSubmitting(false),
    onSuccess: () => {
      toast.success('Post created successfully!');
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
    },
    onError: (error) => {
      toast.error('Failed to create post. Please try again.');
      console.error('Create post error:', error);
    },
  });

  const toggleLikeMutation = useMutation({
    mutationFn: async (postId: string) => {
      if (!user) throw new Error('Must be logged in to like posts');

      console.log('Toggling like for post:', postId);

      // Check if user already liked this post
      const { data: existingLike } = await supabase
        .from('post_interactions')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', user.id)
        .eq('interaction_type', 'like')
        .single();

      if (existingLike) {
        // Unlike the post
        console.log('Removing like for post:', postId);
        const { error } = await supabase
          .from('post_interactions')
          .delete()
          .eq('id', existingLike.id);
        if (error) throw error;
      } else {
        // Like the post
        console.log('Adding like for post:', postId);
        const { error } = await supabase
          .from('post_interactions')
          .insert({
            post_id: postId,
            user_id: user.id,
            interaction_type: 'like'
          });
        if (error) throw error;
      }

      // Force an immediate refetch to get updated counts
      await queryClient.refetchQueries({ queryKey: ['community-posts'] });
    },
    onSuccess: (_, postId) => {
      console.log('Like toggle successful for post:', postId);
      // Invalidate both community posts and like status queries
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      queryClient.invalidateQueries({ queryKey: ['like-status'] });
      
      // Force immediate refresh with a small delay to ensure DB consistency
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['community-posts'] });
      }, 100);
    },
    onError: (error) => {
      toast.error('Failed to update like. Please try again.');
      console.error('Toggle like error:', error);
    },
  });

  const sharePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      if (!user) throw new Error('Must be logged in to share posts');

      const { error } = await supabase
        .from('post_interactions')
        .insert({
          post_id: postId,
          user_id: user.id,
          interaction_type: 'share'
        });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Post shared!');
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      
      // Force immediate refresh for share counts
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['community-posts'] });
      }, 100);
    },
    onError: (error) => {
      toast.error('Failed to share post. Please try again.');
      console.error('Share post error:', error);
    },
  });

  return {
    createPost: createPostMutation,
    isSubmitting,
    toggleLike: toggleLikeMutation.mutate,
    sharePost: sharePostMutation.mutate,
  };
};
