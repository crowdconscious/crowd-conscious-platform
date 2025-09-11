import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import BrandPortalClient from '@/components/brand/BrandPortalClient';

type CommunityNeed = {
  id: string
  title: string
  description: string
  funding_goal: number
  current_funding: number
  currency: string
  core_values: string[]
  status: string
  urgency_level: string
  deadline: string | null
  location_specific: string | null
  created_at: string
  funding_percentage: number
  created_by_name: string
  community: {
    id: string
    name: string
    description: string
    member_count: number
  }
}

const coreValueNames = {
  clean_air: 'Clean Air',
  clean_water: 'Clean Water', 
  safe_cities: 'Safe Cities',
  zero_waste: 'Zero Waste',
  fair_trade: 'Fair Trade'
}

const urgencyColors = {
  low: 'bg-green-100 text-green-800 border-green-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200', 
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  critical: 'bg-red-100 text-red-800 border-red-200'
}

export default async function BrandPortalPage() {
  const supabase = await createClient();

  // Check authentication and ensure user is a brand
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // Verify user type
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single();

  if (!profile || profile.user_type !== 'brand') {
    redirect('/dashboard/individual');
  }

  // Fetch initial community needs data
  const { data: needsData } = await supabase
    .from('community_needs')
    .select(`
      id, title, description, funding_goal, current_funding, currency,
      core_values, status, urgency_level, deadline, location_specific, created_at,
      communities!inner(id, name, description)
    `)
    .in('status', ['proposed', 'validated', 'active'])
    .order('created_at', { ascending: false });

  const formattedNeeds = (needsData || []).map(need => ({
    id: need.id,
    title: need.title,
    description: need.description,
    funding_goal: need.funding_goal,
    current_funding: need.current_funding || 0,
    currency: need.currency || 'USD',
    core_values: need.core_values || [],
    status: need.status,
    urgency_level: need.urgency_level,
    deadline: need.deadline,
    location_specific: need.location_specific,
    created_at: need.created_at,
    funding_percentage: need.funding_goal > 0 ? Math.round(((need.current_funding || 0) / need.funding_goal) * 100) : 0,
    created_by_name: 'Community Member',
    community: {
      id: (need.communities as any).id,
      name: (need.communities as any).name,
      description: (need.communities as any).description,
      member_count: 0
    }
  }));

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-high-contrast mb-2">
              Community Needs
            </h1>
            <p className="text-medium-contrast">
              Discover community needs and create positive impact through strategic sponsorships
            </p>
          </div>

          <BrandPortalClient initialNeeds={formattedNeeds} />
        </main>
      </div>
    </div>
  );
}
