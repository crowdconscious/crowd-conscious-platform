
import { useCommunityPostsQuery } from './useCommunityPostsQuery';
import { useCommunityPostMutations } from './useCommunityPostMutations';

export type { CommunityPost } from './useCommunityPostsQuery';

export const useCommunityPosts = () => {
  const { data: posts = [], isLoading } = useCommunityPostsQuery();
  const mutations = useCommunityPostMutations();

  return {
    posts,
    isLoading,
    ...mutations,
  };
};
