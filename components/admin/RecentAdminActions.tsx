
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useIsMobile } from '@/hooks/use-mobile';

interface RecentAdminActionsProps {
  recentLogs: any[];
  getActionBadgeColor: (action: string) => string;
}

const RecentAdminActions: React.FC<RecentAdminActionsProps> = ({
  recentLogs,
  getActionBadgeColor
}) => {
  const isMobile = useIsMobile();

  const formatLogDetails = (details: any) => {
    if (!details) return 'No details available';
    if (typeof details === 'string') return details;
    if (typeof details === 'object') {
      // Handle specific detail types
      if (details.login_time) {
        return `Login at ${new Date(details.login_time).toLocaleTimeString()}`;
      }
      if (details.role) {
        return `Role: ${details.role}`;
      }
      if (details.target_user_id) {
        return `Target user: ${details.target_user_id.substring(0, 8)}...`;
      }
      // Fallback to JSON string for other objects
      return JSON.stringify(details);
    }
    return String(details);
  };

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader className={isMobile ? 'pb-3 px-4 pt-4' : ''}>
        <CardTitle className={`${isMobile ? 'text-base' : 'text-lg'} text-gray-900`}>
          Recent Admin Actions
        </CardTitle>
      </CardHeader>
      <CardContent className={isMobile ? 'px-4 pb-4' : ''}>
        <ScrollArea className={`${isMobile ? 'h-64' : 'h-80'} w-full`}>
          <div className="space-y-3">
            {recentLogs.length === 0 ? (
              <p className={`text-gray-500 ${isMobile ? 'text-sm' : 'text-base'} text-center py-8`}>
                No recent actions
              </p>
            ) : (
              recentLogs.map((log, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <Badge 
                        className={`${getActionBadgeColor(log.action)} text-white text-xs px-2 py-1`}
                      >
                        {log.action}
                      </Badge>
                      {isMobile && (
                        <span className="text-xs text-gray-500 truncate">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      )}
                    </div>
                    <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600 truncate`}>
                      {formatLogDetails(log.details)}
                    </p>
                    {!isMobile && (
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default RecentAdminActions;
