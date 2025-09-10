import React from 'react';
import { Users, CheckCircle, Award, TrendingUp } from 'lucide-react';

interface CommunityStatsCardsProps {
  stats: {
    communitiesJoined: number;
    activeValidations: number;
    rewardsEarned: number;
    communityImpact: number;
  };
  onCommunitiesClick: () => void;
  onValidationsClick: () => void;
  onRewardsClick: () => void;
  onImpactClick: () => void;
}

const CommunityStatsCards: React.FC<CommunityStatsCardsProps> = ({
  stats,
  onCommunitiesClick,
  onValidationsClick,
  onRewardsClick,
  onImpactClick
}) => {
  const statCards = [
    {
      title: 'Communities Joined',
      value: stats.communitiesJoined,
      icon: Users,
      color: 'text-blue-400',
      description: 'Active community memberships',
      action: onCommunitiesClick,
      actionText: 'View Communities'
    },
    {
      title: 'Active Validations',
      value: stats.activeValidations,
      icon: CheckCircle,
      color: 'text-yellow-400',
      description: 'Community challenges in progress',
      action: onValidationsClick,
      actionText: 'View Progress'
    },
    {
      title: 'Rewards Earned',
      value: stats.rewardsEarned,
      icon: Award,
      color: 'text-green-400',
      description: 'Points from community participation',
      action: onRewardsClick,
      actionText: 'View Rewards'
    },
    {
      title: 'Community Impact',
      value: stats.communityImpact,
      icon: TrendingUp,
      color: 'text-purple-400',
      description: 'Your contribution score this month',
      action: onImpactClick,
      actionText: 'View Impact'
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.title}
            className="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors cursor-pointer group border border-gray-600"
            onClick={stat.action}
          >
            <div className="flex items-center justify-between mb-2">
              <Icon className={`w-5 h-5 ${stat.color}`} />
              <span className="text-2xl font-bold text-white">{stat.value}</span>
            </div>
            <h3 className="text-sm font-medium text-gray-200 mb-1">{stat.title}</h3>
            <p className="text-xs text-gray-300 mb-2">{stat.description}</p>
            <div className="text-xs text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity">
              {stat.actionText} →
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CommunityStatsCards;