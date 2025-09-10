
import { useState, useEffect } from 'react';
import { useShareableLinks } from '@/hooks/useShareableLinks';
import { SharedPollData } from '@/types/sharedPoll';

export const useSharedPollData = (token: string | undefined) => {
  const { getShareableLinkById } = useShareableLinks();
  const [pollData, setPollData] = useState<SharedPollData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPollData = async () => {
      console.log('=== SharedPoll: Starting data fetch ===');
      console.log('Token from URL params:', token);
      
      if (!token) {
        console.error('❌ No token provided in URL params');
        setError('Invalid poll link - no token provided');
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        
        // Add timeout mechanism
        console.log('🔄 Calling getShareableLinkById with token:', token);
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Request timeout after 10 seconds')), 10000);
        });
        
        const dataPromise = getShareableLinkById(token);
        const data = await Promise.race([dataPromise, timeoutPromise]) as SharedPollData;
        
        console.log('📦 Raw response from getShareableLinkById:', data);
        
        if (!data) {
          console.error('❌ No data returned from getShareableLinkById');
          setError('Poll not found. The link may have expired or been deactivated.');
          return;
        }
        
        // Check if this is a valid poll link
        if (data.content_type !== 'poll') {
          console.error('❌ Link is not for a poll, content_type:', data.content_type);
          setError('This link is not for a poll.');
          return;
        }
        
        if (!data.poll) {
          console.error('❌ Data returned but no poll property:', data);
          setError('Poll data is incomplete. Please contact support.');
          return;
        }
        
        // Check if the shareable link is active
        if (data.is_active === false) {
          console.error('❌ Shareable link is not active');
          setError('This poll link has been deactivated.');
          return;
        }
        
        // Check if poll is active
        if (data.poll.is_active === false) {
          console.error('❌ Poll is not active');
          setError('This poll is no longer active.');
          return;
        }
        
        // Check if poll has expired
        if (data.poll.expires_at && new Date(data.poll.expires_at) < new Date()) {
          console.log('⚠️ Poll has expired at:', data.poll.expires_at);
        }
        
        console.log('✅ Successfully setting poll data:', data);
        setPollData(data);
        
      } catch (err) {
        console.error('💥 Error fetching poll data:', err);
        
        // Add more specific error handling
        if (err instanceof Error) {
          if (err.message.includes('timeout')) {
            setError('Request timed out. Please check your internet connection and try again.');
          } else if (err.message.includes('Failed to fetch')) {
            setError('Network error: Unable to connect to the server. Please check your internet connection.');
          } else if (err.message.includes('401') || err.message.includes('unauthorized')) {
            setError('Authorization error: Unable to access poll data.');
          } else if (err.message.includes('403') || err.message.includes('forbidden')) {
            setError('Access denied: You do not have permission to view this poll.');
          } else if (err.message.includes('404') || err.message.includes('not found')) {
            setError('Poll not found: This link may be invalid or expired.');
          } else {
            setError(`Failed to load poll: ${err.message}`);
          }
        } else {
          setError('Failed to load poll: Unknown error occurred');
        }
      } finally {
        console.log('🏁 Setting loading to false');
        setLoading(false);
      }
    };

    fetchPollData();
  }, [token, getShareableLinkById]);

  const refreshPollData = async () => {
    if (!token) return;
    
    try {
      const updatedData = await getShareableLinkById(token) as SharedPollData;
      if (updatedData && updatedData.poll) {
        setPollData(updatedData);
      }
    } catch (err) {
      console.error('Error refreshing poll data:', err);
    }
  };

  return {
    pollData,
    loading,
    error,
    refreshPollData
  };
};
