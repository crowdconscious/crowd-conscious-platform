
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface DashboardStats {
  eventsJoined: number;
  pollsAnswered: number;
  feedbackSubmitted: number;
  challengesJoined: number;
  // General dashboard stats
  totalBusinesses: number;
  totalUsers: number;
  totalCertifications: number;
  totalEvents: number;
  // Pro user stats
  eventsCreated?: number;
  pollsCreated?: number;
  totalEventSubscriptions?: number;
  totalPollVotes?: number;
  businessCertifications?: number;
  averageRating?: number;
  topPollOption?: string;
}

export const useDashboard = () => {
  const { user } = useAuth();

  const { data: userProfile } = useQuery({
    queryKey: ['user-profile', user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: dashboardStats, isLoading } = useQuery({
    queryKey: ['dashboard-stats', user?.id, userProfile?.user_type],
    queryFn: async () => {
      if (!user) return null;

      const stats: DashboardStats = {
        eventsJoined: 0,
        pollsAnswered: 0,
        feedbackSubmitted: 0,
        challengesJoined: 0,
        totalBusinesses: 0,
        totalUsers: 0,
        totalCertifications: 0,
        totalEvents: 0,
      };

      // Get general dashboard stats
      const { data: businesses } = await supabase
        .from('business_locations')
        .select('id')
        .eq('status', 'approved');
      stats.totalBusinesses = businesses?.length || 0;

      const { data: users } = await supabase
        .from('profiles')
        .select('id');
      stats.totalUsers = users?.length || 0;

      const { data: certifications } = await supabase
        .from('business_certifications')
        .select('id');
      stats.totalCertifications = certifications?.length || 0;

      const { data: events } = await supabase
        .from('community_events')
        .select('id');
      stats.totalEvents = events?.length || 0;

      // Get events joined
      const { data: eventsJoined } = await supabase
        .from('event_attendees')
        .select('id')
        .eq('user_id', user.id);
      
      stats.eventsJoined = eventsJoined?.length || 0;

      // Get challenges joined
      const { data: challengesJoined } = await supabase
        .from('challenge_participants')
        .select('id')
        .eq('user_id', user.id);
      stats.challengesJoined = challengesJoined?.length || 0;

      // Get polls answered
      const { data: pollsAnswered } = await supabase
        .from('poll_votes')
        .select('poll_id')
        .eq('user_id', user.id);
      
      // Count unique polls answered
      const uniquePolls = new Set(pollsAnswered?.map(vote => vote.poll_id));
      stats.pollsAnswered = uniquePolls.size;

      // Get feedback submitted
      const { data: feedbackSubmitted } = await supabase
        .from('user_feedback')
        .select('id')
        .eq('user_id', user.id);
      
      stats.feedbackSubmitted = feedbackSubmitted?.length || 0;

      // Pro user additional stats
      if (userProfile?.user_type === 'pro') {
        // Events created
        const { data: eventsCreated } = await supabase
          .from('community_events')
          .select('id')
          .eq('organizer_id', user.id);
        
        stats.eventsCreated = eventsCreated?.length || 0;

        // Polls created
        const { data: pollsCreated } = await supabase
          .from('community_polls')
          .select('id')
          .eq('creator_id', user.id);
        
        stats.pollsCreated = pollsCreated?.length || 0;

        // Total event subscriptions
        const { data: eventSubscriptions } = await supabase
          .from('event_attendees')
          .select('event_id, community_events!inner(organizer_id)')
          .eq('community_events.organizer_id', user.id);
        
        stats.totalEventSubscriptions = eventSubscriptions?.length || 0;

        // Total poll votes on user's polls
        const { data: pollVotes } = await supabase
          .from('poll_votes')
          .select('id, community_polls!inner(creator_id)')
          .eq('community_polls.creator_id', user.id);
        
        stats.totalPollVotes = pollVotes?.length || 0;

        // Business certifications - now counts approved certification applications
        const { data: approvedCertifications } = await supabase
          .from('certification_applications')
          .select('id, business_locations!inner(owner_id)')
          .eq('business_locations.owner_id', user.id)
          .eq('status', 'approved');
        
        stats.businessCertifications = approvedCertifications?.length || 0;

        // Average rating from feedback
        const { data: businessFeedback } = await supabase
          .from('user_feedback')
          .select('rating, business_locations!inner(owner_id)')
          .eq('business_locations.owner_id', user.id)
          .eq('feedback_type', 'brand');
        
        if (businessFeedback && businessFeedback.length > 0) {
          const totalRating = businessFeedback.reduce((sum, feedback) => sum + feedback.rating, 0);
          stats.averageRating = Number((totalRating / businessFeedback.length).toFixed(1));
        }

        // Most voted option in user's polls
        if (stats.pollsCreated && stats.pollsCreated > 0) {
          const { data: topOption } = await supabase
            .from('poll_options')
            .select('option_text, votes_count, community_polls!inner(creator_id)')
            .eq('community_polls.creator_id', user.id)
            .order('votes_count', { ascending: false })
            .limit(1)
            .single();
          
          stats.topPollOption = topOption?.option_text || 'No votes yet';
        }
      }

      return stats;
    },
    enabled: !!user && !!userProfile,
  });

  return {
    dashboardStats,
    isLoading,
    isPro: userProfile?.user_type === 'pro',
  };
};
