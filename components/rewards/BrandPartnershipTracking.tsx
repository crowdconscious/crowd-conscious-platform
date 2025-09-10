import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Building2, 
  TrendingUp, 
  DollarSign, 
  Plus, 
  Calendar, 
  Percent,
  CheckCircle,
  Clock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface BrandPartnership {
  id: string;
  brand_name: string;
  partnership_type: string;
  revenue_amount: number;
  platform_commission: number;
  community_share: number;
  commission_rate: number;
  payment_status: string;
  payment_date: string | null;
  created_at: string;
}

interface BrandPartnershipTrackingProps {
  communityId: string;
  isManager: boolean;
}

const BrandPartnershipTracking: React.FC<BrandPartnershipTrackingProps> = ({ 
  communityId, 
  isManager 
}) => {
  const [partnerships, setPartnerships] = useState<BrandPartnership[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [formData, setFormData] = useState({
    brandName: '',
    partnershipType: 'premium_access',
    revenueAmount: '',
    commissionRate: '12.5'
  });
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user && communityId) {
      fetchPartnerships();
    }
  }, [user, communityId]);

  const fetchPartnerships = async () => {
    try {
      const { data, error } = await supabase
        .from('brand_partnerships')
        .select('*')
        .eq('community_id', communityId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPartnerships(data || []);
    } catch (error) {
      console.error('Error fetching partnerships:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPartnership = async () => {
    if (!user || !formData.brandName.trim() || !formData.revenueAmount) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive'
      });
      return;
    }

    setSubmitting(true);
    try {
      const revenueAmount = parseFloat(formData.revenueAmount);
      const commissionRate = parseFloat(formData.commissionRate) / 100;
      const platformCommission = revenueAmount * commissionRate;
      const communityShare = revenueAmount - platformCommission;

      const { error } = await supabase
        .from('brand_partnerships')
        .insert({
          community_id: communityId,
          brand_name: formData.brandName,
          partnership_type: formData.partnershipType,
          revenue_amount: revenueAmount,
          platform_commission: platformCommission,
          community_share: communityShare,
          commission_rate: commissionRate,
          payment_status: 'pending'
        });

      if (error) throw error;

      toast({
        title: 'Partnership Added',
        description: 'Brand partnership has been recorded successfully.'
      });

      setFormData({
        brandName: '',
        partnershipType: 'premium_access',
        revenueAmount: '',
        commissionRate: '12.5'
      });
      setShowAddDialog(false);
      fetchPartnerships();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add partnership',
        variant: 'destructive'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const updatePaymentStatus = async (partnershipId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('brand_partnerships')
        .update({ 
          payment_status: status,
          payment_date: status === 'completed' ? new Date().toISOString() : null
        })
        .eq('id', partnershipId);

      if (error) throw error;

      toast({
        title: 'Status Updated',
        description: `Partnership payment status updated to ${status}.`
      });

      fetchPartnerships();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update status',
        variant: 'destructive'
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getTotalStats = () => {
    const total = partnerships.reduce((acc, partnership) => ({
      revenue: acc.revenue + partnership.revenue_amount,
      commission: acc.commission + partnership.platform_commission,
      communityShare: acc.communityShare + partnership.community_share
    }), { revenue: 0, commission: 0, communityShare: 0 });

    return total;
  };

  const stats = getTotalStats();

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse text-muted-foreground">Loading partnerships...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Revenue Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Brand Partnership Revenue
            </CardTitle>
            {isManager && (
              <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Partnership
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add Brand Partnership</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="brandName">Brand Name</Label>
                      <Input
                        id="brandName"
                        placeholder="Enter brand name"
                        value={formData.brandName}
                        onChange={(e) => setFormData(prev => ({ ...prev, brandName: e.target.value }))}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="revenueAmount">Revenue Amount ($)</Label>
                      <Input
                        id="revenueAmount"
                        type="number"
                        placeholder="0.00"
                        value={formData.revenueAmount}
                        onChange={(e) => setFormData(prev => ({ ...prev, revenueAmount: e.target.value }))}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="commissionRate">Platform Commission (%)</Label>
                      <Input
                        id="commissionRate"
                        type="number"
                        placeholder="12.5"
                        value={formData.commissionRate}
                        onChange={(e) => setFormData(prev => ({ ...prev, commissionRate: e.target.value }))}
                      />
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSubmitPartnership}
                        disabled={submitting}
                        className="flex-1"
                      >
                        {submitting ? 'Adding...' : 'Add Partnership'}
                      </Button>
                      <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatCurrency(stats.revenue)}
              </div>
              <div className="text-sm text-muted-foreground">Total Revenue</div>
            </div>
            
            <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                {formatCurrency(stats.commission)}
              </div>
              <div className="text-sm text-muted-foreground">Platform Commission</div>
            </div>
            
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatCurrency(stats.communityShare)}
              </div>
              <div className="text-sm text-muted-foreground">Community Share</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Partnership List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Partnership Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          {partnerships.length === 0 ? (
            <div className="text-center py-6">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No partnerships recorded yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Add brand partnerships to track revenue sharing
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {partnerships.map((partnership) => (
                <Card key={partnership.id} className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{partnership.brand_name}</h4>
                          <Badge variant="outline">
                            {partnership.partnership_type.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-muted-foreground">Revenue</div>
                            <div className="font-medium">{formatCurrency(partnership.revenue_amount)}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Commission</div>
                            <div className="font-medium">{formatCurrency(partnership.platform_commission)}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Community Share</div>
                            <div className="font-medium text-green-600">
                              {formatCurrency(partnership.community_share)}
                            </div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Commission Rate</div>
                            <div className="font-medium flex items-center gap-1">
                              <Percent className="h-3 w-3" />
                              {(partnership.commission_rate * 100).toFixed(1)}%
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Created: {new Date(partnership.created_at).toLocaleDateString()}
                          </div>
                          {partnership.payment_date && (
                            <div className="flex items-center gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Paid: {new Date(partnership.payment_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={partnership.payment_status === 'completed' ? 'default' : 
                                   partnership.payment_status === 'pending' ? 'secondary' : 'destructive'}
                          className="flex items-center gap-1"
                        >
                          {partnership.payment_status === 'completed' ? (
                            <CheckCircle className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {partnership.payment_status}
                        </Badge>
                        
                        {isManager && partnership.payment_status === 'pending' && (
                          <Button
                            size="sm"
                            onClick={() => updatePaymentStatus(partnership.id, 'completed')}
                          >
                            Mark Paid
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BrandPartnershipTracking;