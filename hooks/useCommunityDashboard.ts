import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface CommunityStats {
  communitiesJoined: number;
  activeValidations: number;
  rewardsEarned: number;
  communityImpact: number;
}

interface Community {
  id: string;
  name: string;
  description?: string;
  icon_url?: string;
  memberCount: number;
  lastActivity?: string;
  status: 'active' | 'completed' | 'pending';
}

interface RecommendedCommunity extends Community {
  location?: string;
  category: string;
  matchReason: string;
}

interface Activity {
  id: string;
  type: 'validation' | 'achievement' | 'discussion' | 'event';
  title: string;
  description: string;
  communityName: string;
  communityId: string;
  timestamp: string;
  points?: number;
  participants?: number;
}

export const useCommunityDashboard = () => {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['community-dashboard', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      // Fetch user's communities from stakeholders table
      const { data: myCommunitiesData } = await supabase
        .from('community_stakeholders')
        .select(`
          community_id,
          role,
          communities!inner(
            id,
            name,
            description,
            image_url,
            member_count,
            is_active
          )
        `)
        .eq('user_id', user.id);

      // Transform community data
      const myCommunities = myCommunitiesData?.map(item => ({
        id: item.communities.id,
        name: item.communities.name,
        description: item.communities.description,
        icon_url: item.communities.image_url,
        memberCount: item.communities.member_count || 0,
        status: item.communities.is_active ? 'active' as const : 'pending' as const,
        lastActivity: 'Active now' // Can be enhanced with real activity tracking
      })) || [];

      // Fetch recommended communities (active communities user hasn't joined)
      const communityIds = myCommunities.map(c => c.id);
      const { data: recommendedData } = await supabase
        .from('communities')
        .select('id, name, description, image_url, member_count')
        .eq('is_active', true)
        .not('id', 'in', `(${communityIds.join(',') || 'null'})`)
        .limit(5);

      const recommendedCommunities: RecommendedCommunity[] = recommendedData?.map(community => ({
        id: community.id,
        name: community.name,
        description: community.description,
        icon_url: community.image_url,
        memberCount: community.member_count || 0,
        status: 'active' as const,
        category: 'Community', // Can be enhanced with categories
        matchReason: 'Popular in your area',
        location: 'Global'
      })) || [];

      // Mock recent activity data
      const recentActivity: Activity[] = [
        {
          id: '1',
          type: 'validation' as const,
          title: 'Green Energy Challenge Progress',
          description: 'You completed 3 validation steps',
          communityName: myCommunities[0]?.name || 'Community',
          communityId: myCommunities[0]?.id || '',
          timestamp: '2 hours ago',
          points: 15
        },
        {
          id: '2',
          type: 'achievement' as const,
          title: 'Week 1 Milestone Reached',
          description: 'Congratulations on completing your first week!',
          communityName: myCommunities[1]?.name || 'Community',
          communityId: myCommunities[1]?.id || '',
          timestamp: '1 day ago',
          points: 25
        }
      ].filter(activity => activity.communityId); // Filter out activities without valid community IDs

      const stats: CommunityStats = {
        communitiesJoined: myCommunities.length,
        activeValidations: Math.min(myCommunities.length * 2, 8), // Mock: 2 validations per community
        rewardsEarned: myCommunities.length * 40 + Math.floor(Math.random() * 100), // Mock calculation
        communityImpact: Math.floor((myCommunities.length * 15 + Math.random() * 50)) // Mock impact score
      };

      return {
        stats,
        myCommunities: myCommunities.slice(0, 5), // Limit to 5 for display
        recommendedCommunities,
        recentActivity
      };
    },
    enabled: !!user?.id
  });

  return {
    stats: data?.stats || {
      communitiesJoined: 0,
      activeValidations: 0,
      rewardsEarned: 0,
      communityImpact: 0
    },
    isLoading,
    myCommunities: data?.myCommunities || [],
    recommendedCommunities: data?.recommendedCommunities || [],
    recentActivity: data?.recentActivity || []
  };
};