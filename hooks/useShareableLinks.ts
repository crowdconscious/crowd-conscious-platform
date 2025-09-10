
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export interface ShareableLink {
  id: string;
  content_type: 'poll' | 'event';
  content_id: string;
  link_token: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  expires_at: string | null;
  view_count: number;
  response_count: number;
}

export const useShareableLinks = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const createShareableLink = async (contentType: 'poll' | 'event', contentId: string, expiresAt?: Date) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "You must be logged in to create shareable links.",
        variant: "destructive"
      });
      return null;
    }
    
    setIsLoading(true);
    
    try {
      console.log('Starting createShareableLink for:', { contentType, contentId, userId: user.id });
      
      // Check if link already exists for this content
      const { data: existingLink, error: existingError } = await supabase
        .from('shareable_links')
        .select('*')
        .eq('content_type', contentType)
        .eq('content_id', contentId)
        .eq('is_active', true)
        .maybeSingle();
      
      if (existingError) {
        console.error('Error checking existing links:', existingError);
      }
      
      if (existingLink) {
        console.log('Found existing link:', existingLink);
        return existingLink as ShareableLink;
      }
      
      // Generate a new link token using our custom function
      console.log('Generating new link token...');
      const { data: tokenData, error: tokenError } = await supabase.rpc('generate_link_token');
      
      if (tokenError) {
        console.error('Error generating token:', tokenError);
        throw tokenError;
      }
      
      const linkToken = tokenData as string;
      
      if (!linkToken) {
        throw new Error("Failed to generate link token - no token returned");
      }
      
      console.log('Generated token:', linkToken);
      
      // Create the shareable link entry
      const { data: link, error } = await supabase
        .from('shareable_links')
        .insert({
          content_type: contentType,
          content_id: contentId,
          link_token: linkToken,
          created_by: user.id,
          expires_at: expiresAt ? expiresAt.toISOString() : null
        })
        .select()
        .single();
      
      if (error) {
        console.error('Error creating shareable link:', error);
        throw error;
      }
      
      console.log('Created shareable link:', link);
      
      toast({
        title: "Link Created",
        description: "Shareable link has been created successfully.",
      });
      
      return link as ShareableLink;
    } catch (error) {
      console.error('Error in createShareableLink:', error);
      toast({
        title: "Error",
        description: "Failed to create shareable link. Please try again.",
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };
  
  const getShareableLinks = async (contentType: 'poll' | 'event', contentId: string) => {
    try {
      const { data, error } = await supabase
        .from('shareable_links')
        .select('*')
        .eq('content_type', contentType)
        .eq('content_id', contentId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      return data as ShareableLink[];
    } catch (error) {
      console.error('Error getting shareable links:', error);
      return [];
    }
  };
  
  const toggleLinkStatus = async (linkId: string, isActive: boolean) => {
    if (!user) return false;
    
    try {
      const { error } = await supabase
        .from('shareable_links')
        .update({ is_active: isActive })
        .eq('id', linkId)
        .eq('created_by', user.id);
      
      if (error) throw error;
      
      toast({
        title: isActive ? "Link Activated" : "Link Deactivated",
        description: `The shareable link has been ${isActive ? 'activated' : 'deactivated'}.`,
      });
      
      return true;
    } catch (error) {
      console.error('Error updating link status:', error);
      toast({
        title: "Error",
        description: "Failed to update link status.",
        variant: "destructive"
      });
      return false;
    }
  };

  const getShareableLinkById = async (linkToken: string) => {
    try {
      console.log('🔍 useShareableLinks: Starting getShareableLinkById for token:', linkToken);
      console.log('🔍 Current user context:', user ? 'authenticated' : 'anonymous');
      console.log('🔍 Supabase client configured:', !!supabase);
      
      // First increment view count
      console.log('📊 Incrementing view count...');
      const { error: incrementError } = await supabase.rpc('increment_link_stat', {
        p_link_token: linkToken,
        p_stat_type: 'view'
      });
      
      if (incrementError) {
        console.error('❌ Error incrementing view count:', incrementError);
        console.error('❌ Increment error details:', {
          message: incrementError.message,
          code: incrementError.code,
          details: incrementError.details,
          hint: incrementError.hint
        });
      } else {
        console.log('✅ View count incremented successfully');
      }
      
      // Get the shareable link data
      console.log('🔗 Fetching shareable link data...');
      const { data: linkData, error: linkError } = await supabase
        .from('shareable_links')
        .select('*')
        .eq('link_token', linkToken)
        .single();
      
      if (linkError) {
        console.error('❌ Error getting shareable link:', linkError);
        console.error('❌ Link error details:', {
          message: linkError.message,
          code: linkError.code,
          details: linkError.details,
          hint: linkError.hint
        });
        if (linkError.code === 'PGRST116') {
          console.error('No matching shareable link found for token:', linkToken);
        }
        return null;
      }
      
      if (!linkData) {
        console.error('❌ No link data found for token:', linkToken);
        return null;
      }
      
      console.log('✅ Found link data:', linkData);
      
      // Validate content type
      if (linkData.content_type !== 'poll') {
        console.error('❌ Link is not for a poll, content_type:', linkData.content_type);
        return null;
      }
      
      // Check if link is active
      if (!linkData.is_active) {
        console.error('❌ Shareable link is not active');
        return null;
      }
      
      // Get the poll data with its options
      console.log('📊 Fetching poll data for content_id:', linkData.content_id);
      const { data: pollData, error: pollError } = await supabase
        .from('community_polls')
        .select(`
          id,
          question,
          description,
          poll_type,
          expires_at,
          is_active,
          creator_id,
          poll_options (
            id,
            option_text,
            votes_count
          )
        `)
        .eq('id', linkData.content_id)
        .single();
      
      if (pollError) {
        console.error('❌ Error getting poll data:', pollError);
        console.error('❌ Poll error details:', {
          message: pollError.message,
          code: pollError.code,
          details: pollError.details,
          hint: pollError.hint
        });
        if (pollError.code === 'PGRST116') {
          console.error('No poll found with id:', linkData.content_id);
        }
        return null;
      }
      
      if (!pollData) {
        console.error('❌ No poll data found for content_id:', linkData.content_id);
        return null;
      }
      
      console.log('✅ Found poll data:', pollData);
      console.log('📊 Poll options:', pollData.poll_options);
      
      const result = {
        ...linkData,
        poll: pollData
      };
      
      console.log('🎉 Returning combined data successfully:', result);
      return result;
    } catch (error) {
      console.error('💥 Unexpected error in getShareableLinkById:', error);
      console.error('💥 Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack trace',
        name: error instanceof Error ? error.name : 'Unknown error type'
      });
      return null;
    }
  };
  
  return {
    createShareableLink,
    getShareableLinks,
    toggleLinkStatus,
    getShareableLinkById,
    isLoading
  };
};
