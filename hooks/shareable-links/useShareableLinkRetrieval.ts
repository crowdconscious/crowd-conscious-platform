
import { supabase } from '@/integrations/supabase/client';
import { ShareableLink } from './useShareableLinkCreation';

export const useShareableLinkRetrieval = () => {
  const getShareableLinkByToken = async (linkToken: string) => {
    try {
      console.log('🔍 Fetching shareable link for token:', linkToken);
      
      // First increment view count
      const { error: incrementError } = await supabase.rpc('increment_link_stat', {
        p_link_token: linkToken,
        p_stat_type: 'view'
      });
      
      if (incrementError) {
        console.error('Error incrementing view count:', incrementError);
      }
      
      // Get the shareable link data
      const { data: linkData, error: linkError } = await supabase
        .from('shareable_links')
        .select('*')
        .eq('link_token', linkToken)
        .single();
      
      if (linkError || !linkData) {
        console.error('Error getting shareable link:', linkError);
        return null;
      }
      
      // Check if link is active and not expired
      if (!linkData.is_active || 
          (linkData.expires_at && new Date(linkData.expires_at) < new Date())) {
        console.error('Shareable link is inactive or expired');
        return null;
      }
      
      return linkData as ShareableLink;
    } catch (error) {
      console.error('Error in getShareableLinkByToken:', error);
      return null;
    }
  };
  
  return {
    getShareableLinkByToken
  };
};
