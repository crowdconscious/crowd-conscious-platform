import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import {
  TrophyIcon,
  UsersIcon,
  MapPinIcon,
  ChevronRightIcon,
  StarIcon,
  HeartIcon,
  FireIcon,
  CheckCircleIcon,
  ClockIcon,
  CalendarIcon,
  FlagIcon as TargetIcon,
  ChartBarIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

export default async function ImpactTrackingPage() {
  const supabase = await createClient();

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect('/auth/login');
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    redirect('/auth/error?message=Profile not found');
  }

  // Get user's communities with more details
  const { data: userCommunities } = await supabase
    .from('community_members')
    .select(`
      id,
      role,
      contributions_count,
      joined_at,
      reputation_score,
      community_id,
      communities!inner (
        id,
        name,
        description,
        core_values,
        member_count,
        location
      )
    `)
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false });

  // Get recent actions from user's communities
  const communityIds = userCommunities?.map(uc => uc.community_id).filter(Boolean) || [];
  let recentActions: any[] = [];
  
  if (communityIds.length > 0) {
    const { data: actions } = await supabase
      .from('actions')
      .select(`
        id,
        title,
        type,
        status,
        start_date,
        end_date,
        participation_count,
        community_id,
        communities:community_id (
          name,
          core_values
        )
      `)
      .in('community_id', communityIds)
      .in('status', ['active', 'completed'])
      .order('created_at', { ascending: false })
      .limit(6);
    
    recentActions = actions || [];
  }

  // Calculate user's impact metrics
  const totalCommunities = userCommunities?.length || 0;
  const totalContributions = userCommunities?.reduce((sum, uc) => sum + (uc.contributions_count || 0), 0) || 0;
  const totalReputation = userCommunities?.reduce((sum, uc) => sum + (uc.reputation_score || 0), 0) || 0;
  const activeActions = recentActions.filter(a => a.status === 'active').length;

  // Get suggested communities (communities not joined yet with similar core values)
  const joinedCommunityIds = userCommunities?.map(uc => uc.community_id).filter(Boolean) || [];
  const userCoreValues = userCommunities?.flatMap(uc => (uc.communities as any)?.core_values || []) || [];
  
  let suggestedCommunities: any[] = [];
  if (userCoreValues.length > 0) {
    const { data: suggestions } = await supabase
      .from('communities')
      .select(`
        id,
        name,
        description,
        core_values,
        member_count,
        location
      `)
      .overlaps('core_values', userCoreValues)
      .not('id', 'in', `(${joinedCommunityIds.length > 0 ? joinedCommunityIds.join(',') : 'NULL'})`)
      .eq('is_active', true)
      .order('member_count', { ascending: false })
      .limit(4);
    
    suggestedCommunities = suggestions || [];
  }

  // Simple translation function
  const t = (key: string) => {
    const translations: Record<string, string> = {
      'impact.title': 'Your Impact Dashboard',
      'impact.description': 'Track your community contributions and discover new ways to make a difference',
      'impact.totalCommunities': 'Communities Joined',
      'impact.totalContributions': 'Total Contributions',
      'impact.totalReputation': 'Reputation Score',
      'impact.activeActions': 'Active Actions',
      'impact.myCommunities': 'My Communities',
      'impact.recentActions': 'Recent Community Actions',
      'impact.suggestedCommunities': 'Discover More Communities',
      'impact.viewCommunity': 'View Community',
      'impact.joinCommunity': 'Join Community',
      'impact.noActions': 'No recent actions in your communities',
      'impact.noCommunities': 'You haven\'t joined any communities yet',
      'impact.joinFirst': 'Join a community to start making an impact!',
      'impact.exploreAll': 'Explore All Communities',
      'impact.viewAll': 'View All'
    };
    return translations[key] || key;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'event': return CalendarIcon;
      case 'challenge': return TargetIcon;
      case 'poll': return ChartBarIcon;
      default: return CheckCircleIcon;
    }
  };

  const getActionColor = (type: string) => {
    switch (type) {
      case 'event': return 'text-primary bg-primary/20';
      case 'challenge': return 'text-success bg-success/20';
      case 'poll': return 'text-secondary bg-secondary/20';
      default: return 'text-accent bg-accent/20';
    }
  };

  const getCoreValueColor = (coreValues: string[] = []) => {
    const colorMap: Record<string, string> = {
      "Clean Air": "badge-primary",
      "Clean Water": "badge-primary", 
      "Safe Cities": "badge-secondary",
      "Zero Waste": "badge-success",
      "Fair Trade": "badge-success"
    };
    return colorMap[coreValues[0]] || 'badge-outline';
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 md:ml-64">
        <Header />
        
        <main className="flex-1 bg-background">
          <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 pb-12">
            {/* Header Section */}
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-bold text-high-contrast mb-2">
                {t('impact.title')}
              </h1>
              <p className="text-medium-contrast">
                {t('impact.description')}
              </p>
            </div>

            {/* Impact Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-8">
              <div className="card glass-effect-primary p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-lg bg-primary/20 text-primary mr-4">
                    <UsersIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-medium-contrast">{t('impact.totalCommunities')}</p>
                    <p className="text-2xl font-bold text-high-contrast">{totalCommunities}</p>
                  </div>
                </div>
              </div>

              <div className="card glass-effect-primary p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-lg bg-success/20 text-success mr-4">
                    <CheckCircleIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-medium-contrast">{t('impact.totalContributions')}</p>
                    <p className="text-2xl font-bold text-high-contrast">{totalContributions}</p>
                  </div>
                </div>
              </div>

              <div className="card glass-effect-primary p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-lg bg-secondary/20 text-secondary mr-4">
                    <StarIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-medium-contrast">{t('impact.totalReputation')}</p>
                    <p className="text-2xl font-bold text-high-contrast">{totalReputation}</p>
                  </div>
                </div>
              </div>

              <div className="card glass-effect-primary p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-lg bg-accent/20 text-accent mr-4">
                    <FireIcon className="h-6 w-6" />
                  </div>
          <div>
                    <p className="text-sm text-medium-contrast">{t('impact.activeActions')}</p>
                    <p className="text-2xl font-bold text-high-contrast">{activeActions}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* My Communities Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-high-contrast">
                  {t('impact.myCommunities')}
                </h2>
                <Link
                  href="/communities"
                  className="btn btn-outline btn-sm"
                >
                  {t('impact.viewAll')}
                  <ChevronRightIcon className="h-4 w-4 ml-1" />
                </Link>
              </div>

              {userCommunities && userCommunities.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                  {userCommunities.slice(0, 6).map((membership) => {
                    const community = membership.communities as any;
                    return (
                      <Link
                        key={membership.id}
                        href={`/communities/${community?.id}`}
                        className="card glass-effect-primary hover-lift card-hover border-primary/20 p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="font-semibold text-high-contrast line-clamp-1">
                            {community?.name}
                          </h3>
                          <span className={`badge ${getCoreValueColor(community?.core_values)} text-xs`}>
                            {membership.role}
                          </span>
                        </div>
                        <p className="text-sm text-medium-contrast mb-3 line-clamp-2">
                          {community?.description}
                        </p>
                        <div className="flex items-center justify-between text-xs text-medium-contrast">
                          <span>{community?.member_count} members</span>
                          <span>{membership.contributions_count || 0} contributions</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="card glass-effect-secondary p-8 text-center">
                  <UsersIcon className="h-16 w-16 text-medium-contrast mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-high-contrast mb-2">
                    {t('impact.noCommunities')}
                  </h3>
                  <p className="text-medium-contrast mb-6">
                    {t('impact.joinFirst')}
                  </p>
                  <Link
                    href="/communities"
                    className="btn btn-primary"
                  >
                    {t('impact.exploreAll')}
                  </Link>
                </div>
              )}
            </div>

            {/* Recent Actions Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-high-contrast">
                  {t('impact.recentActions')}
                </h2>
              </div>

              {recentActions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                  {recentActions.map((action) => {
                    const ActionIcon = getActionIcon(action.type);
                    return (
                      <div
                        key={action.id}
                        className="card glass-effect-primary hover-lift card-hover border-primary/20 p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className={`p-2 rounded-lg ${getActionColor(action.type)}`}>
                            <ActionIcon className="h-5 w-5" />
                          </div>
                          <span className={`badge ${action.status === 'active' ? 'badge-success' : 'badge-outline'} text-xs`}>
                            {action.status}
                          </span>
                        </div>
                        <h3 className="font-semibold text-high-contrast mb-2 line-clamp-2">
                          {action.title}
                        </h3>
                        <p className="text-sm text-medium-contrast mb-3">
                          {action.communities?.name}
                        </p>
                        <div className="flex items-center justify-between text-xs text-medium-contrast">
                          <span>{action.participation_count || 0} participants</span>
                          {action.start_date && (
                            <span>{formatDate(action.start_date)}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="card glass-effect-secondary p-8 text-center">
                  <ClockIcon className="h-16 w-16 text-medium-contrast mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-high-contrast mb-2">
                    {t('impact.noActions')}
                  </h3>
                  <p className="text-medium-contrast">
                    Join communities and participate in their actions to see them here.
            </p>
          </div>
              )}
            </div>

            {/* Suggested Communities Section */}
            {suggestedCommunities.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-high-contrast">
                    {t('impact.suggestedCommunities')}
                  </h2>
                  <Link
                    href="/communities"
                    className="btn btn-outline btn-sm"
                  >
                    {t('impact.exploreAll')}
                    <ChevronRightIcon className="h-4 w-4 ml-1" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
                  {suggestedCommunities.map((community) => (
                    <div
                      key={community.id}
                      className="card glass-effect-primary hover-lift card-hover border-primary/20 p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-high-contrast line-clamp-1">
                          {community.name}
                        </h3>
                        <span className={`badge ${getCoreValueColor(community.core_values)} text-xs`}>
                          {community.core_values?.[0]}
                        </span>
                      </div>
                      <p className="text-sm text-medium-contrast mb-4 line-clamp-2">
                        {community.description}
                      </p>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs text-medium-contrast">
                          {community.member_count} members
                        </span>
                      </div>
                      <Link
                        href={`/communities/${community.id}`}
                        className="btn btn-primary btn-sm w-full"
                      >
                        {t('impact.viewCommunity')}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}