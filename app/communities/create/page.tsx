import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CreateCommunityForm from '@/components/community/communities/CreateCommunityForm'
import Sidebar from '@/components/shared/Sidebar'
import Header from '@/components/shared/Header'

export default async function CreateCommunityPage() {
  const supabase = await createClient()

  // Check if user is authenticated and get/create profile
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Get user profile from profiles table (direct auth.uid() match)
  const { data: profileData, error: profileError } = await supabase
    .from('profiles')
    .select('id, email, full_name, user_type')
    .eq('id', user.id)
    .single()
  
  let userProfile
  
  // If no profile exists, create a basic one
  if (profileError && profileError.code === 'PGRST116') {
    console.log('Creating profile for user:', user.id)
    const { data: newProfile, error: createError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        user_type: 'individual'
      })
      .select('id, email, full_name, user_type')
      .single()
    
    if (createError) {
      console.error('Failed to create profile:', createError)
      redirect('/auth/error?message=profile_creation_failed')
    }
    
    userProfile = {
      id: newProfile.id,
      full_name: newProfile.full_name || newProfile.email,
      user_type: newProfile.user_type || 'individual'
    }
  } else if (profileError) {
    console.error('Failed to get user profile:', profileError)
    redirect('/auth/error?message=profile_required')
  } else {
    // Profile exists
    userProfile = {
      id: profileData.id,
      full_name: profileData.full_name || profileData.email,
      user_type: profileData.user_type || 'individual'
    }
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 md:ml-64">
        <Header />
        <main className="px-4 py-8 md:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-high-contrast mb-2">Create Community</h1>
              <p className="text-medium-contrast">Start a local community around shared values and create positive change together.</p>
            </div>
            <CreateCommunityForm userProfile={userProfile} />
          </div>
        </main>
      </div>
    </div>
  )
}
