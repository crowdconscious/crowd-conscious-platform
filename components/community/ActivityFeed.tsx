
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCommunityPosts } from '@/hooks/useCommunityPosts';
import CreatePost from './CreatePost';
import PostsList from './PostsList';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

interface ActivityFeedProps {
  isPremiumUser: boolean;
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ isPremiumUser }) => {
  const { posts, isLoading, toggleLike } = useCommunityPosts();
  const [openComments, setOpenComments] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Set up real-time subscription for post updates with better handling
  useEffect(() => {
    console.log('Setting up real-time subscriptions for community posts');
    
    const postsChannel = supabase
      .channel('community-posts-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'community_posts'
        },
        (payload) => {
          console.log('Community posts updated via realtime:', payload);
          // Force refetch to get updated data including counts
          queryClient.refetchQueries({ queryKey: ['community-posts'] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'post_interactions'
        },
        (payload) => {
          console.log('Post interactions updated via realtime:', payload);
          // Force refetch to get updated like/share counts
          queryClient.refetchQueries({ queryKey: ['community-posts'] });
          queryClient.refetchQueries({ queryKey: ['like-status'] });
        }
      )
      .subscribe((status) => {
        console.log('Real-time subscription status:', status);
      });

    return () => {
      console.log('Cleaning up real-time subscription');
      supabase.removeChannel(postsChannel);
    };
  }, [queryClient]);

  // Debug effect to log posts data
  useEffect(() => {
    console.log('Posts data in ActivityFeed:', posts.map(p => ({ 
      id: p.id, 
      content: p.content.substring(0, 50), 
      likes_count: p.likes_count,
      replies_count: p.replies_count,
      shares_count: p.shares_count 
    })));
  }, [posts]);

  const toggleComments = (postId: string) => {
    setOpenComments(openComments === postId ? null : postId);
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sticky composer */}
      <div className="sticky top-0 z-40 bg-gray-900/80 backdrop-blur supports-[backdrop-filter]:bg-gray-900/60 rounded-xl border border-gray-800 p-4">
        <CreatePost isPremiumUser={isPremiumUser} />
      </div>
      
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-xl text-white">Community Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <PostsList
            posts={posts}
            onToggleLike={toggleLike}
            openComments={openComments}
            onToggleComments={toggleComments}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityFeed;
