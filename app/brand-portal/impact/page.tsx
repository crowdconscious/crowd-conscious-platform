import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import {
  TrophyIcon,
  HeartIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

export const metadata = {
  title: 'Brand Impact | Crowd Conscious',
  description: 'Track your brand\'s community impact and sponsorship achievements.',
};

export default async function BrandImpactPage() {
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

  // Get brand impact data (we'll use estimated data for now)
  const impactData = {
    totalSponsored: 12500,
    communitiesSupported: 8,
    activeSponsorships: 3,
    impactScore: 2850,
    certificationLevel: 'Silver',
    sponsorshipHistory: [
      {
        id: '1',
        community: 'Green Earth Alliance',
        need: 'Solar Panel Installation',
        amount: 5000,
        date: '2024-08-15',
        impact: 'Reduced CO2 emissions by 2.3 tons annually'
      },
      {
        id: '2',
        community: 'Local Clean Water',
        need: 'Water Filtration System',
        amount: 3500,
        date: '2024-07-22',
        impact: 'Provided clean water to 150 families'
      },
      {
        id: '3',
        community: 'Urban Gardeners',
        need: 'Community Garden Tools',
        amount: 1500,
        date: '2024-06-10',
        impact: 'Enabled food production for 50 households'
      }
    ],
    recentAchievements: [
      {
        id: '1',
        title: 'Community Champion',
        description: 'Sponsored 5 different communities',
        icon: '🏆',
        earned: '2024-08-20'
      },
      {
        id: '2',
        title: 'Environmental Impact',
        description: 'Contributed to 3 environmental initiatives',
        icon: '🌱',
        earned: '2024-07-15'
      },
      {
        id: '3',
        title: 'Early Supporter',
        description: 'First brand sponsor in your region',
        icon: '⭐',
        earned: '2024-06-05'
      }
    ]
  };

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-high-contrast mb-2">
              Brand Impact
            </h1>
            <p className="text-medium-contrast">
              Track your community impact and celebrate your sponsorship achievements
            </p>
          </div>

          {/* Impact Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <div className="text-primary">
                  <CurrencyDollarIcon className="h-8 w-8" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-high-contrast">
                    ${impactData.totalSponsored.toLocaleString()}
                  </div>
                  <div className="text-sm text-medium-contrast">Total Sponsored</div>
                </div>
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <div className="text-secondary">
                  <UsersIcon className="h-8 w-8" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-high-contrast">
                    {impactData.communitiesSupported}
                  </div>
                  <div className="text-sm text-medium-contrast">Communities Supported</div>
                </div>
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <div className="text-accent">
                  <HeartIcon className="h-8 w-8" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-high-contrast">
                    {impactData.activeSponsorships}
                  </div>
                  <div className="text-sm text-medium-contrast">Active Sponsorships</div>
                </div>
              </div>
            </div>

            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <div className="text-primary">
                  <TrophyIcon className="h-8 w-8" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-high-contrast">
                    {impactData.impactScore.toLocaleString()}
                  </div>
                  <div className="text-sm text-medium-contrast">Impact Score</div>
                </div>
              </div>
            </div>
          </div>

          {/* Certification Level */}
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-8 rounded-lg border mb-8">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-high-contrast">Certification Status</h3>
                <p className="text-medium-contrast">Your current community impact certification level</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gray-300 text-gray-700 font-bold text-xl">
                  <TrophyIcon className="h-6 w-6" />
                  {impactData.certificationLevel}
                </div>
                <p className="text-sm text-medium-contrast mt-2">Impact Certification</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Sponsorships */}
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center gap-2 mb-6">
                <ChartBarIcon className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-semibold text-high-contrast">Recent Sponsorships</h2>
              </div>
              
              <div className="space-y-6">
                {impactData.sponsorshipHistory.map((sponsorship) => (
                  <div key={sponsorship.id} className="p-4 bg-muted rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-1">
                        <h3 className="font-medium text-high-contrast">{sponsorship.need}</h3>
                        <p className="text-sm text-medium-contrast">{sponsorship.community}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">
                          ${sponsorship.amount.toLocaleString()}
                        </div>
                        <div className="text-xs text-medium-contrast">
                          {new Date(sponsorship.date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-sm text-medium-contrast bg-background p-3 rounded border-l-4 border-primary">
                      <strong className="text-high-contrast">Impact:</strong> {sponsorship.impact}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div className="bg-card p-6 rounded-lg border">
              <div className="flex items-center gap-2 mb-6">
                <SparklesIcon className="h-6 w-6 text-secondary" />
                <h2 className="text-xl font-semibold text-high-contrast">Recent Achievements</h2>
              </div>
              
              <div className="space-y-4">
                {impactData.recentAchievements.map((achievement) => (
                  <div key={achievement.id} className="flex items-start gap-4 p-4 bg-muted rounded-lg">
                    <div className="text-2xl">{achievement.icon}</div>
                    <div className="space-y-1">
                      <h3 className="font-medium text-high-contrast">{achievement.title}</h3>
                      <p className="text-sm text-medium-contrast">{achievement.description}</p>
                      <p className="text-xs text-medium-contrast">
                        Earned on {new Date(achievement.earned).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-primary/10 rounded-lg border border-primary/20">
                <h3 className="font-medium text-high-contrast mb-2">Next Achievement</h3>
                <p className="text-sm text-medium-contrast">
                  Support 2 more communities to unlock the <strong>"Community Network Builder"</strong> achievement!
                </p>
                <div className="mt-3 w-full bg-background rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full w-4/5" />
                </div>
                <p className="text-xs text-medium-contrast mt-1">8 of 10 communities supported</p>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="mt-8 bg-muted p-8 rounded-lg text-center">
            <h2 className="text-2xl font-bold text-high-contrast mb-4">
              Ready to Increase Your Impact?
            </h2>
            <p className="text-medium-contrast mb-6">
              Discover new sponsorship opportunities and continue making a difference in your community.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="/brand-portal" className="btn btn-primary">
                Find Sponsorship Opportunities
              </a>
              <a href="/map" className="btn btn-outline">
                Explore Community Map
              </a>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
