import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/shared/Sidebar'
import Header from '@/components/shared/Header'
import Link from 'next/link'
import JoinCommunityButton from '@/components/community/communities/JoinCommunityButton'
import CommunityTabs from '@/components/community/CommunityTabs'

export default async function CommunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const { data: community } = await supabase
    .from('communities')
    .select('id, name, description, core_values, membership_type, created_by, image_url')
    .eq('id', id)
    .single()

  const { count: memberCount } = await supabase
    .from('community_members')
    .select('id', { count: 'exact', head: true })
    .eq('community_id', id)

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          <div className="mb-6">
            <Link href="/communities" className="text-teal-600 hover:text-teal-700 text-sm">← Back to Communities</Link>
          </div>
          <CommunityTabs
            community={{ id, name: community?.name || 'Community', description: community?.description || '', core_values: community?.core_values || [], membership_type: community?.membership_type || 'open', member_count: memberCount ?? 0 }}
          />
        </main>
      </div>
    </div>
  )
}

