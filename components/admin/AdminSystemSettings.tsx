'use client';

import React, { useState } from 'react';
import { 
  Settings, 
  Shield, 
  Mail, 
  Database, 
  Zap,
  Bell,
  Globe,
  Lock,
  AlertTriangle,
  Save,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

const AdminSystemSettings = () => {
  const [settings, setSettings] = useState({
    // Platform Settings
    platformName: 'Crowd Conscious',
    platformDescription: 'Building sustainable communities and conscious businesses',
    maintenanceMode: false,
    registrationOpen: true,
    
    // Security Settings
    requireEmailVerification: true,
    enableTwoFactor: false,
    sessionTimeout: 30,
    passwordMinLength: 8,
    maxLoginAttempts: 5,
    
    // Email Settings
    emailProvider: 'sendgrid',
    smtpHost: '',
    smtpPort: 587,
    emailNotifications: true,
    welcomeEmailEnabled: true,
    
    // Content Moderation
    autoModerationEnabled: true,
    flagThreshold: 3,
    requireBusinessVerification: true,
    
    // API Settings
    rateLimitEnabled: true,
    apiRequestLimit: 1000,
    apiTimeWindow: 60,
    
    // Backup Settings
    autoBackupEnabled: true,
    backupFrequency: 'daily',
    retentionDays: 30
  });

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    // Save settings to API
    console.log('Saving settings:', settings);
    // In a real app, send to your API endpoint
  };

  const handleBackup = () => {
    // Trigger backup
    console.log('Creating backup...');
  };

  const handleRestore = () => {
    // Trigger restore
    console.log('Restoring from backup...');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">System Settings</h2>
          <p className="text-medium-contrast">Configure platform settings and preferences</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleBackup}>
            <Download className="h-4 w-4 mr-2" />
            Backup
          </Button>
          <Button variant="outline" onClick={handleRestore}>
            <Upload className="h-4 w-4 mr-2" />
            Restore
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* Platform Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Platform Configuration
          </CardTitle>
          <CardDescription>Basic platform settings and information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="platformName">Platform Name</Label>
              <Input
                id="platformName"
                value={settings.platformName}
                onChange={(e) => handleSettingChange('platformName', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="platformDescription">Description</Label>
              <Input
                id="platformDescription"
                value={settings.platformDescription}
                onChange={(e) => handleSettingChange('platformDescription', e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Maintenance Mode</Label>
              <p className="text-sm text-medium-contrast">
                Temporarily disable public access to the platform
              </p>
            </div>
            <Switch
              checked={settings.maintenanceMode}
              onCheckedChange={(checked) => handleSettingChange('maintenanceMode', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Open Registration</Label>
              <p className="text-sm text-medium-contrast">
                Allow new users to register for accounts
              </p>
            </div>
            <Switch
              checked={settings.registrationOpen}
              onCheckedChange={(checked) => handleSettingChange('registrationOpen', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security & Authentication
          </CardTitle>
          <CardDescription>Configure security policies and authentication requirements</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                value={settings.sessionTimeout}
                onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="passwordMinLength">Minimum Password Length</Label>
              <Input
                id="passwordMinLength"
                type="number"
                value={settings.passwordMinLength}
                onChange={(e) => handleSettingChange('passwordMinLength', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxLoginAttempts">Maximum Login Attempts</Label>
            <Input
              id="maxLoginAttempts"
              type="number"
              value={settings.maxLoginAttempts}
              onChange={(e) => handleSettingChange('maxLoginAttempts', parseInt(e.target.value))}
              className="w-full md:w-[200px]"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Email Verification</Label>
              <p className="text-sm text-medium-contrast">
                Users must verify their email before accessing the platform
              </p>
            </div>
            <Switch
              checked={settings.requireEmailVerification}
              onCheckedChange={(checked) => handleSettingChange('requireEmailVerification', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Two-Factor Authentication</Label>
              <p className="text-sm text-medium-contrast">
                Require 2FA for admin accounts
              </p>
            </div>
            <Switch
              checked={settings.enableTwoFactor}
              onCheckedChange={(checked) => handleSettingChange('enableTwoFactor', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Email Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Configuration
          </CardTitle>
          <CardDescription>Configure email delivery and notification settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Email Provider</Label>
              <Select 
                value={settings.emailProvider} 
                onValueChange={(value) => handleSettingChange('emailProvider', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sendgrid">SendGrid</SelectItem>
                  <SelectItem value="mailgun">Mailgun</SelectItem>
                  <SelectItem value="smtp">Custom SMTP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="smtpPort">SMTP Port</Label>
              <Input
                id="smtpPort"
                type="number"
                value={settings.smtpPort}
                onChange={(e) => handleSettingChange('smtpPort', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-sm text-medium-contrast">
                Send system notifications via email
              </p>
            </div>
            <Switch
              checked={settings.emailNotifications}
              onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Welcome Email</Label>
              <p className="text-sm text-medium-contrast">
                Send welcome email to new users
              </p>
            </div>
            <Switch
              checked={settings.welcomeEmailEnabled}
              onCheckedChange={(checked) => handleSettingChange('welcomeEmailEnabled', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Content Moderation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Content Moderation
          </CardTitle>
          <CardDescription>Configure automatic content moderation and review processes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="flagThreshold">Auto-flag Threshold</Label>
            <Input
              id="flagThreshold"
              type="number"
              value={settings.flagThreshold}
              onChange={(e) => handleSettingChange('flagThreshold', parseInt(e.target.value))}
              className="w-full md:w-[200px]"
            />
            <p className="text-sm text-medium-contrast">
              Number of reports before content is automatically flagged
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto Moderation</Label>
              <p className="text-sm text-medium-contrast">
                Automatically moderate content based on rules
              </p>
            </div>
            <Switch
              checked={settings.autoModerationEnabled}
              onCheckedChange={(checked) => handleSettingChange('autoModerationEnabled', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Business Verification Required</Label>
              <p className="text-sm text-medium-contrast">
                Require manual verification for business accounts
              </p>
            </div>
            <Switch
              checked={settings.requireBusinessVerification}
              onCheckedChange={(checked) => handleSettingChange('requireBusinessVerification', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            System Status
          </CardTitle>
          <CardDescription>Current system health and performance metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-green-800 dark:text-green-200">Database</p>
                <p className="text-xs text-green-600 dark:text-green-400">Connected</p>
              </div>
              <Badge className="bg-green-100 text-green-800">Healthy</Badge>
            </div>
            <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-200">API Services</p>
                <p className="text-xs text-blue-600 dark:text-blue-400">99.9% uptime</p>
              </div>
              <Badge className="bg-blue-100 text-blue-800">Operational</Badge>
            </div>
            <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
              <div>
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Background Jobs</p>
                <p className="text-xs text-yellow-600 dark:text-yellow-400">12 pending</p>
              </div>
              <Badge className="bg-yellow-100 text-yellow-800">Processing</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSystemSettings;
