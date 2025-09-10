'use client'

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export type UserType = 'individual' | 'brand' | 'admin';

export function useUserType(): { userType: UserType; loading: boolean } {
  const [userType, setUserType] = useState<UserType>('individual');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserType() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          setUserType('individual');
          setLoading(false);
          return;
        }

        // Get user profile with user_type from profiles table
        const { data: userProfile, error } = await supabase
          .from('profiles')
          .select('user_type')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user profile:', error);
          setUserType('individual');
        } else {
          setUserType(userProfile?.user_type || 'individual');
        }
      } catch (error) {
        console.error('Error in useUserType:', error);
        setUserType('individual');
      } finally {
        setLoading(false);
      }
    }

    fetchUserType();

    // Listen for auth changes
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchUserType();
    });

    return () => subscription.unsubscribe();
  }, []);

  return { userType, loading };
}