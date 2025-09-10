
import { 
  Target,
  Calendar,
  BarChart3,
  Globe,
  Users,
  Award,
  Trophy
} from 'lucide-react';

interface StatsCard {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<any>;
  color: string;
  description: string;
  trend?: string;
  comparison?: string;
  usage?: string;
}

export const getImpactScore = (dashboardStats: any, isPro: boolean) => {
  if (!dashboardStats) return 0;
  
  const weights = {
    eventsJoined: 10,
    pollsAnswered: 5,
    feedbackSubmitted: 15,
    challengesJoined: 8,
    eventsCreated: 25,
    pollsCreated: 20,
  };

  let score = 0;
  score += (dashboardStats.eventsJoined || 0) * weights.eventsJoined;
  score += (dashboardStats.pollsAnswered || 0) * weights.pollsAnswered;
  score += (dashboardStats.feedbackSubmitted || 0) * weights.feedbackSubmitted;
  score += (dashboardStats.challengesJoined || 0) * weights.challengesJoined;
  
  if (isPro) {
    score += (dashboardStats.eventsCreated || 0) * weights.eventsCreated;
    score += (dashboardStats.pollsCreated || 0) * weights.pollsCreated;
  }

  return Math.min(score, 1000); // Cap at 1000
};

export const getEngagementLevel = (score: number) => {
  if (score >= 500) return { level: 'Champion', color: 'bg-green-500', description: 'Leading sustainability efforts' };
  if (score >= 200) return { level: 'Advocate', color: 'bg-blue-500', description: 'Actively contributing' };
  if (score >= 50) return { level: 'Supporter', color: 'bg-yellow-500', description: 'Getting involved' };
  return { level: 'Newcomer', color: 'bg-gray-500', description: 'Just getting started' };
};

export const generateQuickActions = (isPro: boolean) => {
  const quickActions = [
    {
      title: 'Join Community Discussion',
      description: 'Participate in ongoing conversations',
      icon: Users,
      color: 'bg-blue-500',
      action: 'join-community',
      impact: '+5 points per interaction'
    },
    {
      title: 'Attend an Event',
      description: 'Find sustainability events near you',
      icon: Calendar,
      color: 'bg-green-500',
      action: 'attend-event',
      impact: '+10 points per event'
    },
    {
      title: 'Join a Challenge',
      description: 'Participate in community challenges',
      icon: Trophy,
      color: 'bg-pink-500',
      action: 'join-challenge',
      impact: '+8 points per challenge'
    },
    {
      title: 'Apply for Certification',
      description: 'Get recognized for your practices',
      icon: Award,
      color: 'bg-yellow-500',
      action: 'certification',
      impact: '+50 points when certified'
    },
  ];

  if (isPro) {
    quickActions.unshift({
      title: 'Create Organization Poll',
      description: 'Engage your team members',
      icon: BarChart3,
      color: 'bg-purple-500',
      action: 'create-poll',
      impact: '+20 points per poll'
    });
  }

  return quickActions;
};

export const generateStatsCards = (
  dashboardStats: any,
  isPro: boolean,
  impactScore: number,
  engagement: any,
  tierLimits: any,
  getCurrentUsage: (feature: string) => number
): StatsCard[] => {
  const statsCards: StatsCard[] = [
    {
      title: 'Community Impact',
      value: impactScore,
      subtitle: `${engagement.level} Level`,
      icon: Target,
      color: engagement.color,
      description: engagement.description,
      trend: '+12% this month'
    },
    {
      title: 'Events Joined',
      value: dashboardStats?.eventsJoined || 0,
      subtitle: 'Sustainability events',
      icon: Calendar,
      color: 'bg-green-500',
      description: 'Participating in local sustainability initiatives',
      comparison: `vs ${dashboardStats?.totalEvents || 0} total events`
    },
    {
      title: 'Polls Answered',
      value: dashboardStats?.pollsAnswered || 0,
      subtitle: 'Community polls',
      icon: BarChart3,
      color: 'bg-blue-500',
      description: 'Contributing to community decisions',
      trend: 'Helping shape our community'
    },
  ];

  if (isPro && dashboardStats) {
    statsCards.push(
      {
        title: 'Events Created',
        value: dashboardStats.eventsCreated || 0,
        subtitle: `Limit: ${tierLimits.events_per_month || '∞'}/month`,
        icon: Globe,
        color: 'bg-purple-500',
        description: 'Leading community engagement',
        usage: `${getCurrentUsage('events_per_month')} used this month`
      },
      {
        title: 'Organization Polls',
        value: dashboardStats.pollsCreated || 0,
        subtitle: `Limit: ${tierLimits.polls_per_month || '∞'}/month`,
        icon: Users,
        color: 'bg-indigo-500',
        description: 'Engaging your team',
        usage: `${getCurrentUsage('polls_per_month')} used this month`
      }
    );
  }

  return statsCards;
};
