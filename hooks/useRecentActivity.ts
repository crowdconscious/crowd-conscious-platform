
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface RecentActivityItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'business_application' | 'certification_awarded' | 'event_created' | 'user_joined';
  created_at: string;
}

export const useRecentActivity = () => {
  return useQuery({
    queryKey: ['recent-activity'],
    queryFn: async () => {
      const activities: RecentActivityItem[] = [];

      // Get recent business applications
      const { data: businessApplications } = await supabase
        .from('business_locations')
        .select(`
          id,
          name,
          status,
          created_at,
          profiles(full_name)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (businessApplications) {
        businessApplications.forEach(app => {
          activities.push({
            id: `business-${app.id}`,
            title: 'New business application submitted',
            description: `${app.name} applied for listing`,
            time: new Date(app.created_at).toLocaleString(),
            type: 'business_application',
            created_at: app.created_at,
          });
        });
      }

      // Get recent certification awards
      const { data: certificationApplications } = await supabase
        .from('certification_applications')
        .select(`
          id,
          status,
          applied_at,
          business_locations(name),
          certifications(name)
        `)
        .eq('status', 'approved')
        .order('reviewed_at', { ascending: false })
        .limit(5);

      if (certificationApplications) {
        certificationApplications.forEach(cert => {
          activities.push({
            id: `cert-${cert.id}`,
            title: 'Certification awarded',
            description: `${cert.business_locations?.name || 'A business'} received ${cert.certifications?.name || 'certification'}`,
            time: new Date(cert.applied_at).toLocaleString(),
            type: 'certification_awarded',
            created_at: cert.applied_at,
          });
        });
      }

      // Get recent events
      const { data: events } = await supabase
        .from('community_events')
        .select(`
          id,
          title,
          created_at,
          profiles(full_name)
        `)
        .order('created_at', { ascending: false })
        .limit(3);

      if (events) {
        events.forEach(event => {
          activities.push({
            id: `event-${event.id}`,
            title: 'New event created',
            description: `${event.profiles?.full_name || 'A user'} created "${event.title}"`,
            time: new Date(event.created_at).toLocaleString(),
            type: 'event_created',
            created_at: event.created_at,
          });
        });
      }

      // Get recent user registrations
      const { data: users } = await supabase
        .from('profiles')
        .select('id, full_name, created_at, user_type')
        .order('created_at', { ascending: false })
        .limit(3);

      if (users) {
        users.forEach(user => {
          activities.push({
            id: `user-${user.id}`,
            title: 'New user joined',
            description: `${user.full_name || 'A user'} joined as ${user.user_type} member`,
            time: new Date(user.created_at).toLocaleString(),
            type: 'user_joined',
            created_at: user.created_at,
          });
        });
      }

      // Sort all activities by date and return top 5
      return activities
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};
