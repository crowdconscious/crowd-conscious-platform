"use client";
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
// import { useTranslation } from '@/contexts/ThemeContext'; // Removed - using inline translations
import { 
  PlusIcon,
  UsersIcon,
  MapPinIcon,
  ChevronRightIcon 
} from '@heroicons/react/24/outline';

type CommunityRow = {
  id: string;
  name: string;
  description: string | null;
  membership_type: 'open' | 'application' | 'invite';
  core_values: string[];
  logo_url: string | null;
  image_url: string | null;
  website_url: string | null;
  location_address: string | null;
};

const coreValueColors = {
  "Clean Air": "badge-clean-air",
  "Clean Water": "badge-clean-water", 
  "Safe Cities": "badge-safe-cities",
  "Zero Waste": "badge-zero-waste",
  "Fair Trade": "badge-fair-trade"
};

export default function CommunitiesPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [communities, setCommunities] = useState<CommunityRow[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [coreValue, setCoreValue] = useState('');
  const [membership, setMembership] = useState('');
  // Simple translation function
  const t = (key: string) => {
    const translations: Record<string, string> = {
      'communities.title': 'Communities',
      'communities.description': 'Join local communities working on environmental and social impact',
      'communities.create': 'Create Community',
      'communities.join': 'Join Community'
    };
    return translations[key] || key;
  };

  const fetchCommunities = async () => {
    setLoading(true);
    const query = supabase
      .from('communities')
      .select('id, name, description, membership_type, core_values, image_url')
      .limit(50);

    if (search) {
      query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }
    if (coreValue) {
      query.contains('core_values', [coreValue]);
    }
    if (membership) {
      query.eq('membership_type', membership);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Communities fetch error:', error.message);
      setCommunities([]);
    } else if (data) {
      setCommunities(data as CommunityRow[]);
      const ids = (data as CommunityRow[]).map(c => c.id);
      const counts: Record<string, number> = {};
      await Promise.all(ids.map(async (id) => {
        const { count } = await supabase
          .from('community_members')
          .select('id', { head: true, count: 'exact' })
          .eq('community_id', id);
        if (typeof count === 'number') counts[id] = count;
      }));
      setMemberCounts(counts);
    }
    setLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      await fetchCommunities();
    })();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Page Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">{t('communities')}</h1>
              <p className="text-foreground">
                Join local communities organizing for environmental and social impact
              </p>
            </div>
            <Link
              href="/communities/create"
              className="btn btn-primary"
            >
              <PlusIcon className="h-5 w-5" />
              Create Community
            </Link>
          </div>

          {/* Loading / Empty / Error states */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm animate-pulse">
                  <div className="h-5 w-1/2 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 w-2/3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 w-full bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 w-5/6 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          )}

          {!loading && communities.length === 0 && (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-8 shadow-sm text-center mb-8">
              <h3 className="text-xl font-semibold text-foreground mb-2">No communities yet</h3>
              <p className="text-muted-foreground mb-4">Be the first to create one for your area.</p>
              <Link href="/communities/create" className="btn btn-primary">Create Community</Link>
            </div>
          )}
          {!loading && communities.length === 0 && (
            <div className="flex justify-center mb-8">
              <button className="btn btn-outline" onClick={() => window.location.reload()}>Retry</button>
            </div>
          )}

          {/* Search and Filters */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Search Communities
                </label>
                <input
                  type="text"
                  placeholder="Search by name or description..."
                  className="input w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Core Values
                </label>
                <select className="input w-full" value={coreValue} onChange={(e) => setCoreValue(e.target.value)}>
                  <option value="">All Values</option>
                  <option value="clean_air">Clean Air</option>
                  <option value="clean_water">Clean Water</option>
                  <option value="safe_cities">Safe Cities</option>
                  <option value="zero_waste">Zero Waste</option>
                  <option value="fair_trade">Fair Trade</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Membership Type
                </label>
                <select className="input w-full" value={membership} onChange={(e) => setMembership(e.target.value)}>
                  <option value="">All Types</option>
                  <option value="open">Open</option>
                  <option value="application">Application Required</option>
                  <option value="invite">Invite Only</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button className="btn btn-primary" onClick={fetchCommunities}>Search</button>
              <button className="btn btn-outline" onClick={() => { setSearch(''); setCoreValue(''); setMembership(''); fetchCommunities(); }}>Reset</button>
            </div>
          </div>

          {/* Communities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(loading ? [] : communities).map((community) => (
              <div
                key={community.id}
                className="card glass-effect-primary hover-lift card-hover border-primary/20 p-6"
              >
                {/* Community Header */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">{community.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center">
                      <MapPinIcon className="h-4 w-4 mr-1" />
                      —
                    </p>
                  </div>
                  <span className={`
                    px-2 py-1 text-xs rounded-full font-medium
                    ${community.membership_type === 'open' ? 'bg-green-100 text-green-800' : 
                      community.membership_type === 'application' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-gray-100 dark:bg-gray-700 text-gray-800'}
                  `}>
                    {community.membership_type === 'open' ? 'Open' : 
                     community.membership_type === 'application' ? 'Application' : 'Invite Only'}
                  </span>
                </div>

                {/* Description */}
                <p className="text-foreground mb-6 line-clamp-3 leading-relaxed">
                  {community.description || ''}
                </p>

                {/* Core Values */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {(community.core_values || []).map((value) => (
                    <span 
                      key={value}
                      className={`badge ${coreValueColors[value as keyof typeof coreValueColors] || 'badge-primary'} text-sm px-3 py-1`}
                    >
                      {value}
                    </span>
                  ))}
                </div>

                {/* Stats */}
                <div className="text-sm text-muted-foreground mb-6 flex items-center">
                  <UsersIcon className="h-4 w-4 mr-2" />
                  Members: {memberCounts[community.id] ?? '—'}
                </div>

                {/* Recent Activity */}
                <div className="mb-6">
                  <p className="text-sm text-muted-foreground mb-2">Member Count:</p>
                  <p className="text-sm text-foreground leading-relaxed">{memberCounts[community.id] || 0} members</p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-auto">
                  <Link
                    href={`/communities/${community.id}`}
                    className="btn btn-outline flex-1 py-3"
                  >
                    View
                    <ChevronRightIcon className="h-4 w-4 ml-2" />
                  </Link>
                  <JoinInline communityId={community.id} membershipType={community.membership_type as any} />
                </div>
              </div>
            ))}
          </div>

          {/* Call to Action */}
          <div className="mt-12 text-center card glass-effect-secondary p-8">
            <h2 className="text-2xl font-bold gradient-text mb-4">
              Can't find your community?
            </h2>
            <p className="text-medium-contrast mb-6">
              Start organizing your neighbors around the causes you care about
            </p>
            <Link
              href="/communities/create"
              className="btn btn-accent btn-lg"
            >
              <PlusIcon className="h-5 w-5" />
              Create Your Community
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

function JoinInline({ communityId, membershipType }: { communityId: string; membershipType: 'open' | 'application' | 'invite' }) {
  'use client'
  const [loading, setLoading] = useState(false)
  const disabled = membershipType === 'invite'
  const label = membershipType === 'open' ? 'Join' : membershipType === 'application' ? 'Apply' : 'Invite Only'
  const handle = async () => {
    if (disabled) return
    setLoading(true)
    try {
      const res = await fetch('/api/communities/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ communityId, membershipType })
      })
      if (!res.ok) alert('Failed')
      else window.location.reload()
    } finally {
      setLoading(false)
    }
  }
  return (
    <button className={`btn ${disabled ? 'btn-outline' : 'btn-primary'}`} onClick={handle} disabled={disabled || loading}>
      {loading ? '…' : label}
    </button>
  )
}