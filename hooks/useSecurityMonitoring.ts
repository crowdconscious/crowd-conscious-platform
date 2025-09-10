
import { useState, useEffect } from 'react';
import { getAuditLogs, AuditLogEntry } from '@/utils/auditLogging';
import { getSessionTimeRemaining } from '@/utils/sessionSecurity';
import { supabase } from '@/integrations/supabase/client';

export const useSecurityMonitoring = () => {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [sessionTimeRemaining, setSessionTimeRemaining] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const loadAuditLogs = async () => {
      try {
        // Try to load from database first
        const { data, error } = await supabase
          .from('audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);

        if (!error && data) {
          // Transform database format to match expected format
          const transformedLogs = data.map(log => ({
            id: log.id,
            action: log.action,
            resource_type: log.resource_type,
            resource_id: log.resource_id,
            user_id: log.user_id,
            ip_address: log.ip_address,
            details: (log.details as Record<string, any>) || {},
            timestamp: log.created_at
          }));
          setAuditLogs(transformedLogs);
        } else {
          // Fallback to localStorage
          console.warn('Using localStorage fallback for audit logs:', error);
          const logs = getAuditLogs();
          setAuditLogs(logs);
        }
      } catch (error) {
        console.error('Error loading audit logs:', error);
        const logs = getAuditLogs();
        setAuditLogs(logs);
      }
    };

    const updateSessionTime = () => {
      const remaining = getSessionTimeRemaining();
      setSessionTimeRemaining(remaining);
    };

    loadAuditLogs();
    updateSessionTime();

    // Update session time every minute
    const sessionInterval = setInterval(updateSessionTime, 60000);
    
    // Refresh logs every 30 seconds
    const logsInterval = setInterval(() => {
      loadAuditLogs();
      setRefreshKey(prev => prev + 1);
    }, 30000);

    return () => {
      clearInterval(sessionInterval);
      clearInterval(logsInterval);
    };
  }, [refreshKey]);

  const refreshData = () => {
    setRefreshKey(prev => prev + 1);
  };

  const formatTimeRemaining = (ms: number) => {
    const minutes = Math.floor(ms / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  const getActionBadgeColor = (action: string) => {
    if (action.includes('LOGIN')) return 'bg-green-600';
    if (action.includes('DELETE')) return 'bg-red-600';
    if (action.includes('ASSIGNED') || action.includes('APPROVED')) return 'bg-blue-600';
    if (action.includes('REJECTED') || action.includes('REMOVED')) return 'bg-orange-600';
    return 'bg-gray-600';
  };

  const recentLogs = auditLogs.slice(0, 10);
  const suspiciousActivity = auditLogs.filter(log => 
    log.action.includes('DELETE') || log.action.includes('REJECTED')
  ).length;

  return {
    auditLogs,
    sessionTimeRemaining,
    refreshData,
    formatTimeRemaining,
    getActionBadgeColor,
    recentLogs,
    suspiciousActivity
  };
};
