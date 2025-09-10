
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, AlertTriangle, Clock, Activity } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface SecurityOverviewCardsProps {
  auditLogs: any[];
  suspiciousActivity: number;
  sessionTimeRemaining: number;
  formatTimeRemaining: (ms: number) => string;
}

const SecurityOverviewCards: React.FC<SecurityOverviewCardsProps> = ({
  auditLogs,
  suspiciousActivity,
  sessionTimeRemaining,
  formatTimeRemaining
}) => {
  const isMobile = useIsMobile();

  const cards = [
    {
      title: 'Total Actions',
      value: auditLogs.length,
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Suspicious Activity',
      value: suspiciousActivity,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Session Time',
      value: formatTimeRemaining(sessionTimeRemaining),
      icon: Clock,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Security Status',
      value: 'Active',
      icon: Shield,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    }
  ];

  return (
    <div className={`grid gap-3 sm:gap-4 ${isMobile ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} className="bg-white border border-gray-200 hover:shadow-sm transition-shadow">
            <CardHeader className={`flex flex-row items-center justify-between space-y-0 ${isMobile ? 'pb-2 px-3 pt-3' : 'pb-2'}`}>
              <CardTitle className={`${isMobile ? 'text-xs' : 'text-sm'} font-medium text-gray-600 truncate`}>
                {card.title}
              </CardTitle>
              <Icon className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'} ${card.color}`} />
            </CardHeader>
            <CardContent className={isMobile ? 'px-3 pb-3' : ''}>
              <div className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold text-gray-900`}>
                {card.value}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default SecurityOverviewCards;
