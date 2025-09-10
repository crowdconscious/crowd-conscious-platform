
import { supabase } from '@/integrations/supabase/client';

export interface AuditLogEntry {
  id: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  user_id: string;
  ip_address?: string;
  details?: Record<string, any>;
  timestamp: string;
}

export const AUDIT_ACTIONS = {
  ADMIN_LOGIN: 'ADMIN_LOGIN',
  USER_ROLE_ASSIGNED: 'USER_ROLE_ASSIGNED',
  USER_ROLE_REMOVED: 'USER_ROLE_REMOVED',
  USER_DELETED: 'USER_DELETED',
  BUSINESS_APPROVED: 'BUSINESS_APPROVED',
  BUSINESS_REJECTED: 'BUSINESS_REJECTED',
  CERTIFICATION_APPROVED: 'CERTIFICATION_APPROVED',
  CERTIFICATION_REJECTED: 'CERTIFICATION_REJECTED',
  SECURITY_VIOLATION: 'SECURITY_VIOLATION',
  SUSPICIOUS_ACTIVITY: 'SUSPICIOUS_ACTIVITY',
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  BUSINESS_CREATE: 'BUSINESS_CREATE',
  BUSINESS_UPDATE: 'BUSINESS_UPDATE',
  BUSINESS_DELETE: 'BUSINESS_DELETE',
  CERTIFICATION_CREATE: 'CERTIFICATION_CREATE',
  CERTIFICATION_UPDATE: 'CERTIFICATION_UPDATE',
  PASSWORD_CHANGE: 'PASSWORD_CHANGE',
  ROLE_CHANGE: 'ROLE_CHANGE',
  FAILED_LOGIN: 'FAILED_LOGIN'
} as const;

export const logAdminAction = async (logData: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
  try {
    console.log('Admin action logged:', logData);
    
    // Try to insert into database first
    const { error } = await supabase
      .from('audit_logs')
      .insert({
        user_id: logData.user_id,
        action: logData.action,
        resource_type: logData.resource_type,
        resource_id: logData.resource_id,
        details: logData.details || {},
        ip_address: logData.ip_address || await getClientIP(),
        user_agent: navigator.userAgent
      });

    if (error) {
      console.error('Failed to log to database, using localStorage fallback:', error);
      // Store in localStorage as fallback
      const fallbackLog = {
        ...logData,
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        ip_address: logData.ip_address || await getClientIP()
      };
      
      const existingLogs = getAuditLogs();
      const updatedLogs = [fallbackLog, ...existingLogs].slice(0, 100); // Keep last 100 logs
      localStorage.setItem('audit_logs', JSON.stringify(updatedLogs));
    }
  } catch (error) {
    console.error('Error in audit logging:', error);
    // Fallback to localStorage on any error
    const fallbackLog = {
      ...logData,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      ip_address: logData.ip_address || 'unknown'
    };
    
    const existingLogs = getAuditLogs();
    const updatedLogs = [fallbackLog, ...existingLogs].slice(0, 100);
    localStorage.setItem('audit_logs', JSON.stringify(updatedLogs));
  }
};

export const getAuditLogs = (): AuditLogEntry[] => {
  try {
    const logs = localStorage.getItem('audit_logs');
    return logs ? JSON.parse(logs) : [];
  } catch (error) {
    console.error('Error retrieving audit logs:', error);
    return [];
  }
};

const getClientIP = async (): Promise<string> => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    return 'unknown';
  }
};
