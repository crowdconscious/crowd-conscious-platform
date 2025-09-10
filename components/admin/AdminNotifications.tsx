
import React from 'react';
import { Bell, Award, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdminNotifications } from '@/hooks/useAdminNotifications';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const AdminNotifications = () => {
  const { notifications, isLoading, unreadCount } = useAdminNotifications();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleCreateNotification = async (application: any) => {
    if (!user) return;

    try {
      const { error } = await supabase.rpc('create_notification', {
        p_user_id: application.applicant_id,
        p_type: 'certification_application_update',
        p_title: 'Application Update',
        p_message: `Your certification application for ${application.certificationName} has been reviewed.`,
        p_data: {
          applicationId: application.applicationId,
          businessName: application.businessName,
          certificationName: application.certificationName
        }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Notification sent to applicant",
      });
    } catch (error: any) {
      toast({
        title: "Error", 
        description: "Failed to send notification",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-green-500" />
            <span>Notifications</span>
          </div>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="bg-red-600">
              {unreadCount}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {notifications.length === 0 ? (
          <p className="text-gray-400 text-center py-4">No pending notifications</p>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="flex items-start space-x-3 p-3 bg-gray-700 rounded-lg border border-gray-600"
              >
                <div className="flex-shrink-0">
                  {notification.type === 'certification_application' && (
                    <Award className="w-5 h-5 text-yellow-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">
                    {notification.title}
                  </p>
                  <p className="text-sm text-gray-300 mt-1">
                    {notification.message}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-400">
                        {new Date(notification.created_at).toLocaleDateString()} at{' '}
                        {new Date(notification.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCreateNotification(notification.data)}
                    >
                      Notify Applicant
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminNotifications;
