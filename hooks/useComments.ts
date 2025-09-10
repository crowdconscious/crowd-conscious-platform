
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface Comment {
  id: string;
  user_id: string;
  content_type: string;
  content_id: string;
  comment_text: string;
  created_at: string;
  updated_at: string;
  profiles?: {
    full_name: string;
    avatar_url?: string;
  };
}

export const useComments = (contentType: 'post' | 'poll' | 'event' | 'feedback', contentId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Map content types to their actual table names for database operations
  const getDbContentType = (type: 'post' | 'poll' | 'event' | 'feedback') => {
    switch (type) {
      case 'feedback':
        return 'user_feedback';
      default:
        return type;
    }
  };

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['comments', contentType, contentId],
    queryFn: async () => {
      // First fetch comments
      const { data: commentsData, error: commentsError } = await supabase
        .from('comments')
        .select('*')
        .eq('content_type', getDbContentType(contentType))
        .eq('content_id', contentId)
        .order('created_at', { ascending: true });

      if (commentsError) throw commentsError;

      if (!commentsData || commentsData.length === 0) {
        return [];
      }

      // Get unique user IDs from comments
      const userIds = [...new Set(commentsData.map(comment => comment.user_id))];

      // Fetch profiles for these users
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        // Continue without profiles rather than failing completely
      }

      // Create a map of user_id to profile
      const profilesMap = new Map();
      if (profilesData) {
        profilesData.forEach(profile => {
          profilesMap.set(profile.id, {
            full_name: profile.full_name || 'Anonymous User',
            avatar_url: profile.avatar_url
          });
        });
      }

      // Combine comments with profile data
      const commentsWithProfiles = commentsData.map(comment => ({
        ...comment,
        profiles: profilesMap.get(comment.user_id) || { full_name: 'Anonymous User' }
      })) as Comment[];

      return commentsWithProfiles;
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async (commentText: string) => {
      if (!user) throw new Error('Must be logged in to comment');

      const { error } = await supabase
        .from('comments')
        .insert({
          user_id: user.id,
          content_type: getDbContentType(contentType),
          content_id: contentId,
          comment_text: commentText
        });

      if (error) throw error;
    },
    onMutate: () => setIsSubmitting(true),
    onSettled: () => setIsSubmitting(false),
    onSuccess: () => {
      toast.success('Comment added successfully!');
      queryClient.invalidateQueries({ queryKey: ['comments', contentType, contentId] });
    },
    onError: (error) => {
      toast.error('Failed to add comment. Please try again.');
      console.error('Add comment error:', error);
    },
  });

  const addComment = (commentText: string) => {
    addCommentMutation.mutate(commentText);
  };

  return {
    comments,
    isLoading,
    addComment,
    isSubmitting,
  };
};
