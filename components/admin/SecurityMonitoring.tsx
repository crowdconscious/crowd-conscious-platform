import React from 'react';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSecurityMonitoring } from '@/hooks/useSecurityMonitoring';
import SecurityOverviewCards from './SecurityOverviewCards';
import RecentAdminActions from './RecentAdminActions';
import SecurityRecommendations from './SecurityRecommendations';
const SecurityMonitoring = () => {
  const {
    auditLogs,
    sessionTimeRemaining,
    refreshData,
    formatTimeRemaining,
    getActionBadgeColor,
    recentLogs,
    suspiciousActivity
  } = useSecurityMonitoring();
  return <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold flex items-center text-zinc-500">
          <Shield className="w-8 h-8 text-green-500 mr-3" />
          Security Monitoring
        </h2>
        <Button onClick={refreshData} variant="outline" className="bg-gray-800 border-gray-700 text-gray-300 hover:text-white">
          Refresh Data
        </Button>
      </div>

      <SecurityOverviewCards auditLogs={auditLogs} suspiciousActivity={suspiciousActivity} sessionTimeRemaining={sessionTimeRemaining} formatTimeRemaining={formatTimeRemaining} />

      <RecentAdminActions recentLogs={recentLogs} getActionBadgeColor={getActionBadgeColor} />

      <SecurityRecommendations />
    </div>;
};
export default SecurityMonitoring;