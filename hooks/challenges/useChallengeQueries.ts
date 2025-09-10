
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Challenge } from '@/types/challenge';

export const useChallengeQueries = () => {
  const { user } = useAuth();

  const { data: challenges = [], isLoading } = useQuery({
    queryKey: ['challenges'],
    queryFn: async () => {
      // Query challenges with profile information
      const { data: challengesData, error } = await supabase
        .from('community_challenges' as any)
        .select('*')
        .order('start_date', { ascending: true });

      if (error) {
        console.log('Query error:', error);
        throw error;
      }

      // Get participant data separately
      const challengeIds = challengesData?.map((c: any) => c.id) || [];
      let participantsData: any[] = [];
      
      if (challengeIds.length > 0) {
        const { data: participants } = await supabase
          .from('challenge_participants' as any)
          .select('challenge_id, user_id')
          .in('challenge_id', challengeIds);
        
        participantsData = participants || [];
      }

      const transformedChallenges: Challenge[] = (challengesData || []).map((challenge: any) => ({
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        start_date: challenge.start_date,
        end_date: challenge.end_date,
        max_participants: challenge.max_participants,
        current_participants: challenge.current_participants || 0,
        organizer_id: challenge.organizer_id,
        organizer_name: challenge.profiles?.full_name || 'Unknown',
        certification_id: challenge.certification_id,
        certification_name: challenge.certifications?.name,
        status: challenge.status,
        user_participating: user ? participantsData.some((participant: any) => 
          participant.challenge_id === challenge.id && participant.user_id === user.id
        ) : false,
        flyer_image_url: challenge.flyer_image_url
      }));

      return transformedChallenges;
    },
    enabled: !!user,
  });

  return {
    challenges,
    isLoading
  };
};
