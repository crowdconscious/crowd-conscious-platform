
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CommunityPost {
  id: string;
  user_id: string;
  content: string;
  post_type: string;
  parent_post_id?: string;
  likes_count: number;
  replies_count: number;
  shares_count: number;
  created_at: string;
  updated_at: string;
  external_link?: string;
  profiles: {
    full_name: string;
    avatar_url?: string;
  } | null;
}

export const useCommunityPostsQuery = () => {
  return useQuery({
    queryKey: ['community-posts'],
    queryFn: async () => {
      console.log('Fetching community posts...');
      
      // First fetch posts
      const { data: postsData, error: postsError } = await supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (postsError) {
        console.error('Error fetching community posts:', postsError);
        throw postsError;
      }

      if (!postsData || postsData.length === 0) {
        console.log('No community posts found');
        return [];
      }

      // Get unique user IDs
      const userIds = [...new Set(postsData.map(post => post.user_id))];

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
          profilesMap.set(profile.id, profile);
        });
      }

      // Transform the data to ensure proper typing
      const transformedPosts = postsData.map(post => {
        const profile = profilesMap.get(post.user_id);
        
        return {
          ...post,
          profiles: profile 
            ? { 
                full_name: profile.full_name || 'Anonymous User',
                avatar_url: profile.avatar_url 
              }
            : { full_name: 'Anonymous User' }
        };
      }) as CommunityPost[];

      console.log('Successfully fetched posts with profiles:', transformedPosts.length);
      console.log('Posts with like counts:', transformedPosts.map(p => ({ id: p.id, likes_count: p.likes_count })));
      return transformedPosts;
    },
    refetchInterval: 10000, // Refetch every 10 seconds to ensure fresh data
    staleTime: 0, // Always consider data stale to force fresh fetches
  });
};
