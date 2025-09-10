import React from 'react';
import { Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useNotificationPreferences } from '@/hooks/useNotificationPreferences';

const NotificationPreferences = () => {
  const { preferences, isLoading, updatePreferences, isUpdating } = useNotificationPreferences();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!preferences) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">
            Failed to load notification preferences
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleToggle = (key: keyof typeof preferences, value: boolean) => {
    if (key !== 'user_id') {
      updatePreferences({ [key]: value });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Notification Preferences</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* General Settings */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium">General</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="email-enabled">Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive notifications via email
                </p>
              </div>
              <Switch
                id="email-enabled"
                checked={preferences.email_enabled}
                onCheckedChange={(value) => handleToggle('email_enabled', value)}
                disabled={isUpdating}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="push-enabled">Push Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive push notifications in your browser
                </p>
              </div>
              <Switch
                id="push-enabled"
                checked={preferences.push_enabled}
                onCheckedChange={(value) => handleToggle('push_enabled', value)}
                disabled={isUpdating}
              />
            </div>
          </div>
        </div>

        <Separator />

        {/* Category Settings */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium">Categories</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="community-updates">Community Updates</Label>
                <p className="text-sm text-muted-foreground">
                  New posts, events, and community activities
                </p>
              </div>
              <Switch
                id="community-updates"
                checked={preferences.community_updates}
                onCheckedChange={(value) => handleToggle('community_updates', value)}
                disabled={isUpdating}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="sponsorship-updates">Sponsorship Updates</Label>
                <p className="text-sm text-muted-foreground">
                  New sponsorship opportunities and updates
                </p>
              </div>
              <Switch
                id="sponsorship-updates"
                checked={preferences.sponsorship_updates}
                onCheckedChange={(value) => handleToggle('sponsorship_updates', value)}
                disabled={isUpdating}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="validation-requests">Validation Requests</Label>
                <p className="text-sm text-muted-foreground">
                  Action validation requests and approvals
                </p>
              </div>
              <Switch
                id="validation-requests"
                checked={preferences.validation_requests}
                onCheckedChange={(value) => handleToggle('validation_requests', value)}
                disabled={isUpdating}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationPreferences;