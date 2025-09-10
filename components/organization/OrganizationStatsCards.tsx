
import React from 'react';
import { Users, FileText, Activity, MessageCircle } from 'lucide-react';

interface OrganizationStatsCardsProps {
  stats: {
    totalMembers: number;
    pendingRequests: number;
    activePolls: number;
    recentActivityCount: number;
    totalPollResponses: number;
  };
  onMembersClick: () => void;
  onPendingClick: () => void;
  onPollsClick: () => void;
  onActivityClick: () => void;
}

const OrganizationStatsCards: React.FC<OrganizationStatsCardsProps> = ({
  stats,
  onMembersClick,
  onPendingClick,
  onPollsClick,
  onActivityClick
}) => {
  const statCards = [
    {
      title: 'Total Members',
      value: stats.totalMembers,
      icon: Users,
      color: 'text-blue-400',
      description: 'Active organization members',
      action: onMembersClick,
      actionText: 'View Members'
    },
    {
      title: 'Pending Requests',
      value: stats.pendingRequests,
      icon: FileText,
      color: 'text-yellow-400',
      description: 'Membership requests awaiting approval',
      action: onPendingClick,
      actionText: 'Review Requests'
    },
    {
      title: 'Active Polls',
      value: stats.activePolls,
      icon: MessageCircle,
      color: 'text-green-400',
      description: 'Organization polls currently running',
      action: onPollsClick,
      actionText: 'Manage Polls'
    },
    {
      title: 'Recent Activity',
      value: stats.recentActivityCount,
      icon: Activity,
      color: 'text-purple-400',
      description: 'Posts from members this week',
      action: onActivityClick,
      actionText: 'View Activity'
    },
  ];

  return (
    <>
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

      {stats.totalPollResponses > 0 && (
        <div className="mt-4 p-4 bg-gray-700 rounded-lg border border-gray-600">
          <div className="flex items-center justify-between">
            <span className="text-gray-200">Poll Engagement</span>
            <span className="text-white font-semibold">{stats.totalPollResponses} total responses</span>
          </div>
        </div>
      )}
    </>
  );
};

export default OrganizationStatsCards;
