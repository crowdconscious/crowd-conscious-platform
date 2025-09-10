
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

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

interface ImpactStatsGridProps {
  statsCards: StatsCard[];
}

const ImpactStatsGrid: React.FC<ImpactStatsGridProps> = ({ statsCards }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {statsCards.map((stat, index) => (
        <Card key={index} className="relative overflow-hidden bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <p className="text-sm font-medium text-gray-300">{stat.title}</p>
                <div className="flex items-baseline space-x-2">
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  {stat.trend && (
                    <span className="text-sm text-green-400 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {stat.trend}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-400">{stat.subtitle}</p>
                {stat.description && (
                  <p className="text-xs text-gray-300">{stat.description}</p>
                )}
                {stat.comparison && (
                  <p className="text-xs text-blue-400">{stat.comparison}</p>
                )}
                {stat.usage && (
                  <p className="text-xs text-purple-400">{stat.usage}</p>
                )}
              </div>
              <div className={`p-3 rounded-full ${stat.color} bg-opacity-20`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ImpactStatsGrid;
