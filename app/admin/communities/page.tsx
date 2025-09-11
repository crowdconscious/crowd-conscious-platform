import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import AdminCommunityManagement from '@/components/admin/AdminCommunityManagement';
import {
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

export default async function AdminCommunitiesPage() {
  const supabase = await createClient();

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // Verify admin access
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single();

  if (profile?.user_type !== 'admin') {
    redirect('/dashboard/individual');
  }

  // Fetch communities data
  const { data: communities, error: communitiesError } = await supabase
    .from('communities')
    .select(`
      id,
      name,
      description,
      created_at,
      member_count,
      core_values,
      profiles!communities_creator_id_fkey (full_name, id)
    `)
    .order('created_at', { ascending: false });

  console.log('Admin communities - Data:', { communities, communitiesError });

  // Get community deletion requests (we'll simulate for now)
  const deletionRequests = communities?.filter((_, index) => index < 2).map(community => ({
    id: `del_${community.id}`,
    community_id: community.id,
    community_name: community.name,
    requester_name: (community.profiles as any)?.full_name || 'Unknown User',
    reason: 'Community goals have been achieved',
    requested_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'pending'
  })) || [];

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Link 
                href="/dashboard/admin" 
                className="flex items-center gap-2 text-medium-contrast hover:text-high-contrast"
              >
                <ArrowLeftIcon className="h-5 w-5" />
                Back to Dashboard
              </Link>
            </div>
            <h1 className="text-3xl font-bold text-high-contrast mb-2">
              Community Management
            </h1>
            <p className="text-medium-contrast">
              Manage, verify, and moderate communities on the platform.
            </p>
          </div>

          {/* Community Management Component */}
          <AdminCommunityManagement 
            communities={communities as any || []}
            deletionRequests={deletionRequests}
          />
        </main>
      </div>
    </div>
  );
}
