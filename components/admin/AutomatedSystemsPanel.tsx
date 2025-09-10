
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { RefreshCw, Users, Mail, Award, Calendar } from 'lucide-react';

const AutomatedSystemsPanel: React.FC = () => {
  const [loading, setLoading] = useState<string | null>(null);
  const { toast } = useToast();

  const triggerFunction = async (functionName: string, displayName: string, body = {}) => {
    setLoading(functionName);
    try {
      const { data, error } = await supabase.functions.invoke(functionName, {
        body
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: `${displayName} completed successfully`,
      });

      console.log(`${displayName} result:`, data);
    } catch (error) {
      console.error(`Error triggering ${functionName}:`, error);
      toast({
        title: "Error",
        description: `Failed to trigger ${displayName}`,
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  const systemActions = [
    {
      id: 'update-certification-challenges',
      name: 'Update Certification Challenges',
      description: 'Process all active certification challenges and update their status',
      icon: Award,
      color: 'bg-blue-500'
    },
    {
      id: 'cleanup-inactive-users',
      name: 'Cleanup Inactive Users',
      description: 'Remove users who have been inactive for 30+ days',
      icon: Users,
      color: 'bg-red-500'
    },
    {
      id: 'send-inactivity-reminders',
      name: 'Send Inactivity Reminders',
      description: 'Send reminder emails to users inactive for 25 days',
      icon: Mail,
      color: 'bg-yellow-500'
    },
    {
      id: 'send-certification-reminders',
      name: 'Send Certification Reminders',
      description: 'Send reminder emails for active certification challenges',
      icon: Calendar,
      color: 'bg-green-500'
    },
    {
      id: 'send-monthly-summary',
      name: 'Send Monthly Summary (Test)',
      description: 'Send monthly summary email to current user',
      icon: Mail,
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Automated Systems</h2>
        <p className="text-gray-600">
          Manually trigger automated processes for testing and maintenance
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {systemActions.map((action) => {
          const Icon = action.icon;
          const isLoading = loading === action.id;
          
          return (
            <Card key={action.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${action.color}`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <CardTitle className="text-lg">{action.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">
                  {action.description}
                </p>
                <Button 
                  onClick={() => triggerFunction(action.id, action.name)}
                  disabled={isLoading}
                  className="w-full"
                  variant={isLoading ? "secondary" : "default"}
                >
                  {isLoading ? (
                    <>
                      <RefreshCw size={16} className="mr-2 animate-spin" />
                      Running...
                    </>
                  ) : (
                    'Trigger Now'
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-yellow-500 rounded-lg">
              <RefreshCw size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-yellow-800 mb-1">Automated Schedule</h3>
              <div className="text-sm text-yellow-700 space-y-1">
                <p>• <strong>Inactivity Reminders:</strong> Daily at 1:00 AM UTC</p>
                <p>• <strong>Inactive User Cleanup:</strong> Daily at 2:00 AM UTC</p>
                <p>• <strong>Certification Challenges:</strong> Daily at 3:00 AM UTC</p>
                <p>• <strong>Certification Reminders:</strong> Weekly on Mondays at 9:00 AM UTC</p>
                <p>• <strong>Monthly Summaries:</strong> Monthly on 1st at 10:00 AM UTC</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AutomatedSystemsPanel;
