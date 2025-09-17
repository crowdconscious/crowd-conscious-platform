import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/shared/Sidebar'
import Header from '@/components/shared/Header'
import ImpactDashboard from '@/components/dashboard/ImpactDashboard'

export default async function ImpactPage() {
  const supabase = await createClient()

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/auth/login')
  }

  // Get user profile for context
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single()

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-high-contrast mb-2">Impact Dashboard</h1>
            <p className="text-medium-contrast">
              Track your positive impact on communities and see how your contributions make a difference.
            </p>
          </div>

          {/* Impact Dashboard Component */}
          <ImpactDashboard userId={user.id} />
        </main>
      </div>
    </div>
  )
}