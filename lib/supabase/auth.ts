import { createClient } from '@/lib/supabase/client'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { User } from '@supabase/supabase-js'

export type UserProfile = {
  id: string
  email: string
  user_type?: 'individual' | 'brand' | 'admin'
  full_name?: string
  avatar_url?: string
  created_at?: string
  updated_at?: string
}

/**
 * Server-side version of ensureUserProfile
 * Uses the profiles table which matches auth.uid() directly
 */
export async function ensureUserProfile(user: User, useServerClient = false): Promise<{ profile: UserProfile | null; error: string | null }> {
  try {
    const supabase = useServerClient ? await createServerClient() : createClient()
    
    console.log('🔍 Checking user profile for:', user.id)
    
    // Check if profile exists in profiles table
    const { data: existingProfile, error: checkError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (checkError && checkError.code === 'PGRST116') {
      // Profile doesn't exist, create it
      console.log('📝 Creating user profile for:', user.email)
      
      const profileData = {
        id: user.id,
        email: user.email || '',
        user_type: (user.user_metadata?.user_type as 'individual' | 'brand' | 'admin') || 'individual',
        full_name: user.user_metadata?.full_name || `${user.user_metadata?.first_name || ''} ${user.user_metadata?.last_name || ''}`.trim() || null,
        avatar_url: user.user_metadata?.avatar_url || null
      }

      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert(profileData)
        .select('*')
        .single()

      if (createError) {
        console.error('❌ Failed to create user profile:', createError)
        return { profile: null, error: `Failed to create user profile: ${createError.message}` }
      }
      
      console.log('✅ User profile created successfully')
      return { profile: newProfile as UserProfile, error: null }
      
    } else if (checkError) {
      console.error('❌ Error checking user profile:', checkError)
      return { profile: null, error: `Error checking user profile: ${checkError.message}` }
    }
    
    // Profile exists
    console.log('✅ User profile exists')
    return { profile: existingProfile as UserProfile, error: null }
    
  } catch (error) {
    console.error('❌ Unexpected error in ensureUserProfile:', error)
    return { profile: null, error: `Unexpected error: ${error}` }
  }
}

/**
 * Gets the current user's profile from the profiles table
 */
export async function getCurrentUserProfile(useServerClient = false): Promise<{ profile: UserProfile | null; error: string | null }> {
  try {
    const supabase = useServerClient ? await createServerClient() : createClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
      return { profile: null, error: `Authentication error: ${authError.message}` }
    }
    
    if (!user) {
      return { profile: null, error: 'User not authenticated' }
    }
    
    // Ensure profile exists and return it
    return await ensureUserProfile(user, useServerClient)
    
  } catch (error) {
    console.error('❌ Unexpected error in getCurrentUserProfile:', error)
    return { profile: null, error: `Unexpected error: ${error}` }
  }
}

/**
 * Updates a user's profile in the profiles table
 */
export async function updateUserProfile(
  profileData: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>,
  useServerClient = false
): Promise<{ profile: UserProfile | null; error: string | null }> {
  try {
    const supabase = useServerClient ? await createServerClient() : createClient()
    
    // Get the authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
      return { profile: null, error: `Authentication error: ${authError.message}` }
    }
    
    if (!user) {
      return { profile: null, error: 'User not authenticated' }
    }
    
    // Update the profile in profiles table
    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update({
        ...profileData,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id)
      .select('*')
      .single()

    if (updateError) {
      console.error('❌ Failed to update user profile:', updateError)
      return { profile: null, error: `Failed to update profile: ${updateError.message}` }
    }
    
    console.log('✅ User profile updated successfully')
    return { profile: updatedProfile as UserProfile, error: null }
    
  } catch (error) {
    console.error('❌ Unexpected error in updateUserProfile:', error)
    return { profile: null, error: `Unexpected error: ${error}` }
  }
}