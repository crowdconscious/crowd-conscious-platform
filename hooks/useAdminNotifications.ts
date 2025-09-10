
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface AdminNotification {
  id: string;
  type: 'certification_application';
  title: string;
  message: string;
  data: {
    applicationId: string;
    businessName: string;
    certificationName: string;
    applicantName: string;
  };
  created_at: string;
}

export const useAdminNotifications = () => {
  const { user } = useAuth();

  const { data: pendingApplications = [], isLoading } = useQuery({
    queryKey: ['admin-notifications', user?.id],
    queryFn: async () => {
      if (!user) return [];

      // Check if user is admin
      const { data: adminRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .single();

      if (!adminRole) return [];

      // Get pending certification applications with explicit profile join
      const { data, error } = await supabase
        .from('certification_applications')
        .select(`
          *,
          certifications(name),
          business_locations(name),
          applicant_profiles:profiles!certification_applications_applicant_id_fkey(full_name)
        `)
        .eq('status', 'pending')
        .order('applied_at', { ascending: false });

      if (error) throw error;

      // Transform to notification format
      const notifications: AdminNotification[] = data.map(app => ({
        id: app.id,
        type: 'certification_application' as const,
        title: 'New Certification Application',
        message: `${app.applicant_profiles?.full_name || 'A user'} has applied for ${app.certifications?.name || 'a certification'} for ${app.business_locations?.name || 'their business'}`,
        data: {
          applicationId: app.id,
          businessName: app.business_locations?.name || 'Unknown Business',
          certificationName: app.certifications?.name || 'Unknown Certification',
          applicantName: app.applicant_profiles?.full_name || 'Unknown User',
        },
        created_at: app.applied_at,
      }));

      return notifications;
    },
    enabled: !!user,
    refetchInterval: 30000, // Check for new notifications every 30 seconds
  });

  return {
    notifications: pendingApplications,
    isLoading,
    unreadCount: pendingApplications.length,
  };
};
