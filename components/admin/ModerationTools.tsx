import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BottomSheet from '@/components/ui/bottom-sheet';
import { 
  Shield, 
  Ban, 
  CheckCircle, 
  FileText, 
  Megaphone, 
  AlertTriangle,
  Download,
  Eye,
  X,
  MessageSquare
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';

interface ModerationAction {
  id: string;
  type: 'suspend_community' | 'verify_brand' | 'send_announcement';
  title: string;
  description: string;
  target?: string;
  severity: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  created_at: string;
}

const ModerationTools: React.FC = () => {
  const [selectedAction, setSelectedAction] = useState<ModerationAction | null>(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch pending moderation actions
  const { data: pendingActions = [] } = useQuery({
    queryKey: ['pending-moderation-actions'],
    queryFn: async () => {
      // This would typically come from a moderation_actions table
      // For now, we'll return mock data
      return [
        {
          id: '1',
          type: 'suspend_community' as const,
          title: 'Review Community: Green Tech Solutions',
          description: 'Multiple reports of spam content',
          target: 'Green Tech Solutions',
          severity: 'high' as const,
          status: 'pending' as const,
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          type: 'verify_brand' as const,
          title: 'Brand Verification: EcoWare Co.',
          description: 'Brand submitted verification documents',
          target: 'EcoWare Co.',
          severity: 'medium' as const,
          status: 'pending' as const,
          created_at: new Date().toISOString()
        }
      ] as ModerationAction[];
    }
  });

  const handleSuspendCommunity = async (communityId: string, reason: string) => {
    try {
      // This would typically update the community status
      toast({
        title: "Community Suspended",
        description: "The community has been suspended and members notified.",
      });
      queryClient.invalidateQueries({ queryKey: ['pending-moderation-actions'] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to suspend community.",
        variant: "destructive",
      });
    }
  };

  const handleVerifyBrand = async (brandId: string) => {
    try {
      const { error } = await supabase
        .from('brands')
        .update({ 
          is_conscious_verified: true,
          verification_date: new Date().toISOString()
        })
        .eq('id', brandId);

      if (error) throw error;

      toast({
        title: "Brand Verified",
        description: "The brand has been manually verified.",
      });
      queryClient.invalidateQueries({ queryKey: ['pending-moderation-actions'] });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to verify brand.",
        variant: "destructive",
      });
    }
  };

  const handleSendAnnouncement = async (message: string, targetAudience: string) => {
    try {
      // This would typically use an edge function to send notifications
      toast({
        title: "Announcement Sent",
        description: `Platform announcement sent to ${targetAudience}.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send announcement.",
        variant: "destructive",
      });
    }
  };

  const handleExportReports = async (reportType: string) => {
    try {
      // This would typically generate and download a report
      toast({
        title: "Report Generated",
        description: `${reportType} report has started downloading.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate report.",
        variant: "destructive",
      });
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'warning';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'suspend_community': return <Ban className="h-4 w-4" />;
      case 'verify_brand': return <CheckCircle className="h-4 w-4" />;
      case 'send_announcement': return <Megaphone className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <Card className="glass-effect">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-primary" />
            <span>Quick Moderation Actions</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center space-y-2 h-auto py-3"
              onClick={() => handleSendAnnouncement("Platform maintenance scheduled", "all_users")}
            >
              <Megaphone className="h-4 w-4" />
              <span className="text-xs">Send Alert</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center space-y-2 h-auto py-3"
              onClick={() => handleExportReports("Financial")}
            >
              <Download className="h-4 w-4" />
              <span className="text-xs">Export Reports</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center space-y-2 h-auto py-3"
              onClick={() => handleExportReports("User Activity")}
            >
              <FileText className="h-4 w-4" />
              <span className="text-xs">Activity Log</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              className="flex flex-col items-center space-y-2 h-auto py-3"
            >
              <Eye className="h-4 w-4" />
              <span className="text-xs">Monitor</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Pending Actions */}
      <Card className="glass-effect">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <span>Pending Actions</span>
            </CardTitle>
            <Badge variant="secondary">
              {pendingActions.length} pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {pendingActions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No pending moderation actions</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingActions.map((action) => (
                <div
                  key={action.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedAction(action);
                    setIsActionModalOpen(true);
                  }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {getActionIcon(action.type)}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-foreground">{action.title}</div>
                      <div className="text-sm text-muted-foreground">{action.description}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getSeverityColor(action.severity)}>
                      {action.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Management Tabs */}
      <Card className="glass-effect">
        <CardHeader>
          <CardTitle>Management Sections</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="communities" className="w-full">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
              <TabsTrigger value="communities">Communities</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="brands">Brands</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
            
            <TabsContent value="communities" className="mt-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Community Management</h4>
                  <Button size="sm" variant="outline">
                    View All Communities
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Manage community settings, suspend problematic communities, and monitor engagement.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="users" className="mt-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">User Management</h4>
                  <Button size="sm" variant="outline">
                    View All Users
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Manage user accounts, roles, and handle user reports.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="brands" className="mt-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Brand Management</h4>
                  <Button size="sm" variant="outline">
                    View All Brands
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Verify brands manually, manage partnerships, and monitor brand activities.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="reports" className="mt-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Financial Reports</h4>
                  <Button size="sm" variant="outline">
                    Generate Reports
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Export financial reports, commission summaries, and platform analytics.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Action Detail Modal */}
      <BottomSheet
        open={isActionModalOpen}
        onOpenChange={setIsActionModalOpen}
        title="Moderation Action"
        description={selectedAction?.title}
      >
        {selectedAction && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant={getSeverityColor(selectedAction.severity)}>
                {selectedAction.severity.toUpperCase()} PRIORITY
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsActionModalOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium">{selectedAction.title}</h4>
              <p className="text-sm text-muted-foreground">{selectedAction.description}</p>
              {selectedAction.target && (
                <p className="text-sm">
                  <span className="font-medium">Target:</span> {selectedAction.target}
                </p>
              )}
            </div>
            
            <div className="flex space-x-2 pt-4">
              <Button
                size="sm"
                onClick={() => {
                  // Handle action based on type
                  if (selectedAction.type === 'suspend_community') {
                    handleSuspendCommunity(selectedAction.id, 'Manual admin action');
                  } else if (selectedAction.type === 'verify_brand') {
                    handleVerifyBrand(selectedAction.id);
                  }
                  setIsActionModalOpen(false);
                }}
              >
                Take Action
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsActionModalOpen(false)}
              >
                Review Later
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};

export default ModerationTools;