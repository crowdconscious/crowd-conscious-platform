
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useTierSystem } from '@/hooks/useTierSystem';
import UsageMeter from './UsageMeter';
import TierBadge from './TierBadge';
import { Loader2 } from 'lucide-react';

const TierLimitsDisplay: React.FC = () => {
  const { 
    currentTier, 
    getTierLimits, 
    getCurrentUsage, 
    loading 
  } = useTierSystem();

  if (loading) {
    return (
      <Card className="bg-gray-900 border-gray-700">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-teal-400" />
        </CardContent>
      </Card>
    );
  }

  const limits = getTierLimits();

  const usageItems = [
    {
      key: 'polls_per_month',
      label: 'Monthly Polls',
      limit: limits.polls_per_month,
      usage: getCurrentUsage('polls_per_month')
    },
    {
      key: 'events_per_month', 
      label: 'Monthly Events',
      limit: limits.events_per_month,
      usage: getCurrentUsage('events_per_month')
    },
    {
      key: 'business_locations',
      label: 'Business Locations',
      limit: limits.business_locations,
      usage: getCurrentUsage('business_locations')
    },
    {
      key: 'shareable_links',
      label: 'Shareable Links',
      limit: limits.shareable_links,
      usage: getCurrentUsage('shareable_links')
    }
  ];

  return (
    <Card className="bg-gray-900 border-gray-700">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-white">
          <span>Usage & Limits</span>
          <TierBadge tier={currentTier} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          {usageItems.map((item) => (
            <UsageMeter
              key={item.key}
              featureName={item.key}
              currentUsage={item.usage}
              limit={item.limit}
              label={item.label}
            />
          ))}
        </div>
        
        {/* Feature Access */}
        <div className="pt-4 border-t border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Feature Access</h4>
          <div className="grid gap-2 text-sm">
            <div className={`flex justify-between items-center p-2 rounded ${limits.analytics_access ? 'bg-green-900/20 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
              <span>Analytics Dashboard</span>
              <span>{limits.analytics_access ? '✓' : '✗'}</span>
            </div>
            <div className={`flex justify-between items-center p-2 rounded ${limits.priority_support ? 'bg-green-900/20 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
              <span>Priority Support</span>
              <span>{limits.priority_support ? '✓' : '✗'}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TierLimitsDisplay;
