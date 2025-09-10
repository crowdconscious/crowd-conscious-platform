
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { generateShareableUrl } from '@/utils/shareableLinks';

export type ShareableContentType = 'poll' | 'event' | 'challenge' | 'post' | 'achievement';

export interface ShareableLink {
  id: string;
  content_type: ShareableContentType;
  content_id: string;
  link_token: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
  expires_at: string | null;
  view_count: number;
  response_count: number;
}

export const useShareableLinkCreation = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const createShareableLink = async (
    contentType: ShareableContentType, 
    contentId: string, 
    expiresAt?: Date,
    customDescription?: string
  ) => {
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
      // Check if link already exists for this content
      const { data: existingLink } = await supabase
        .from('shareable_links')
        .select('*')
        .eq('content_type', contentType)
        .eq('content_id', contentId)
        .eq('is_active', true)
        .single();
      
      if (existingLink) {
        // Return existing active link
        return {
          ...existingLink,
          public_url: generateShareableUrl(existingLink.link_token)
        };
      }
      
      // Generate a new link token
      const { data: tokenData } = await supabase.rpc('generate_link_token');
      const linkToken = tokenData as string;
      
      if (!linkToken) {
        throw new Error("Failed to generate link token");
      }
      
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
      
      if (error) throw error;
      
      const publicUrl = generateShareableUrl(linkToken);
      
      toast({
        title: "Link Created",
        description: "Shareable link has been created successfully.",
      });
      
      return {
        ...link,
        public_url: publicUrl
      } as ShareableLink & { public_url: string };
    } catch (error) {
      console.error('Error creating shareable link:', error);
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
  
  return {
    createShareableLink,
    isLoading
  };
};
