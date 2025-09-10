import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SafeCommunityMapClient from '@/components/shared/map/SafeCommunityMapClient'
import BackButton from '@/components/shared/navigation/BackButton'

export const metadata = {
  title: 'Community Impact Map | Crowd Conscious',
  description: 'Discover local communities with funding needs and sponsorship opportunities. Find hyper-local impact projects to support in your area.',
}

export default async function MapPage() {
  const supabase = await createClient()

  // Check if user is authenticated
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get user type to determine map experience
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type')
    .eq('id', user.id)
    .single()

  const userType = profile?.user_type || 'individual'

  // Map description based on user type
  const mapDescription = userType === 'brand' 
    ? 'Discover local communities with funding needs and sponsorship opportunities near you. Support hyper-local impact through targeted community investments.'
    : 'Explore communities in your area working on environmental and social impact projects. See where local action is happening and how you can get involved.'

  const mapTitle = userType === 'brand'
    ? 'Community Sponsorship Map'
    : 'Community Impact Map'

  return (
    <div className="main-layout">
      <div className="content-area">
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          {/* Back to Dashboard */}
          <div className="mb-4">
            <BackButton href="/dashboard" label="Back to Dashboard" />
          </div>

          {/* Header */}
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-high-contrast mb-4">
              {mapTitle}
            </h1>
            <p className="text-medium-contrast text-lg max-w-4xl">
              {mapDescription}
            </p>
            
            {/* Brand-specific call-to-action */}
            {userType === 'brand' && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-blue-800 dark:text-blue-200 text-sm">
                  💡 <strong>Brand Portal:</strong> Use the filters below to find communities that align with your values and impact goals. 
                  Click on community markers to view funding opportunities and sponsorship details.
                </p>
              </div>
            )}
          </div>

          {/* Community Map */}
          <SafeCommunityMapClient user={user} userType={userType} />
        </main>
      </div>
    </div>
  )
}