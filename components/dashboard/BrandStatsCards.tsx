'use client';

import { useSettings } from '@/contexts/SettingsContext';
import {
  CurrencyDollarIcon,
  UsersIcon,
  TrophyIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

interface BrandStatsCardsProps {
  totalSponsored: number; // Amount in USD
  communitiesSupported: number;
  activeSponsorships: number;
  impactScore: number;
}

export default function BrandStatsCards({
  totalSponsored,
  communitiesSupported,
  activeSponsorships,
  impactScore
}: BrandStatsCardsProps) {
  const { t, formatCurrencyDisplay } = useSettings();

  const statsData = [
    {
      label: t('totalSponsored'),
      value: formatCurrencyDisplay(totalSponsored, { compact: true }),
      icon: CurrencyDollarIcon,
      iconColor: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      label: t('communitiesSupported'),
      value: communitiesSupported.toLocaleString(),
      icon: UsersIcon,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20'
    },
    {
      label: 'Active Sponsorships',
      value: activeSponsorships.toLocaleString(),
      icon: TrophyIcon,
      iconColor: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20'
    },
    {
      label: 'Impact Score',
      value: impactScore.toLocaleString(),
      icon: ChartBarIcon,
      iconColor: 'text-teal-600',
      bgColor: 'bg-teal-50 dark:bg-teal-900/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statsData.map((stat, index) => (
        <div key={stat.label} className="bg-card p-6 rounded-lg border hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-high-contrast">
                {stat.value}
              </p>
            </div>
            <div className={`p-3 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

