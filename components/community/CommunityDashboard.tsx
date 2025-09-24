import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Search, Plus, Eye } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCommunityDashboard } from '@/hooks/useCommunityDashboard';
import CommunityStatsCards from './CommunityStatsCards';
import MyCommunities from './MyCommunities';
import RecommendedCommunities from './RecommendedCommunities';
import CommunityActivity from './CommunityActivity';

const CommunityDashboard: React.FC = () => {
  const router = useRouter();
  const [activeView, setActiveView] = useState<'my' | 'recommended' | 'activity'>('my');

  const {
    stats,
    isLoading,
    myCommunities,
    recommendedCommunities,
    recentActivity
  } = useCommunityDashboard();

  if (isLoading || !stats) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-2 text-teal-400" />
              Community Discovery
            </div>
            <Button 
              onClick={() => router.push('/certifications')}
              variant="outline"
              size="sm"
              className="bg-transparent border-gray-600 hover:bg-gray-700 text-gray-300 hover:text-white"
            >
              <Eye className="w-4 h-4 mr-1" />
              View All
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CommunityStatsCards
            stats={stats}
            onCommunitiesClick={() => setActiveView('my')}
            onValidationsClick={() => setActiveView('activity')}
            onRewardsClick={() => router.push('/profile')}
            onImpactClick={() => setActiveView('activity')}
          />

          <div className="mt-4 flex gap-2">
            <Button 
              onClick={() => router.push('/certifications')}
              className="bg-teal-600 hover:bg-teal-700 text-white"
              size="sm"
            >
              <Search className="w-4 h-4 mr-1" />
              Explore Communities
            </Button>
            <Button 
              onClick={() => router.push('/create-certification')}
              variant="outline"
              size="sm"
              className="bg-transparent border-gray-600 hover:bg-gray-700 text-gray-300 hover:text-white"
            >
              <Plus className="w-4 h-4 mr-1" />
              Create Community
            </Button>
          </div>

          {/* Community Content Tabs */}
          <div className="mt-6">
            <div className="flex space-x-1 mb-4">
              <button
                onClick={() => setActiveView('my')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeView === 'my'
                    ? 'bg-teal-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                My Communities
              </button>
              <button
                onClick={() => setActiveView('recommended')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeView === 'recommended'
                    ? 'bg-teal-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                Recommended
              </button>
              <button
                onClick={() => setActiveView('activity')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  activeView === 'activity'
                    ? 'bg-teal-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700'
                }`}
              >
                Activity Feed
              </button>
            </div>

            <div className="min-h-[200px]">
              {activeView === 'my' && (
                <MyCommunities communities={myCommunities} />
              )}
              {activeView === 'recommended' && (
                <RecommendedCommunities communities={recommendedCommunities} />
              )}
              {activeView === 'activity' && (
                <CommunityActivity activities={recentActivity} />
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default CommunityDashboard;