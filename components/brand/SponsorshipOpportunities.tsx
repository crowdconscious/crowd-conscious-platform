import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Heart, Users, Target, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';

interface SponsorshipOpportunity {
  community_id: string;
  community_name: string;
  community_description: string;
  need_id: string;
  need_title: string;
  need_description: string;
  funding_goal: number;
  current_funding: number;
  member_count: number;
}

interface SponsorshipFormData {
  amount: number;
  message?: string;
}

const SponsorshipOpportunities: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedOpportunity, setSelectedOpportunity] = useState<SponsorshipOpportunity | null>(null);
  const [sponsorshipForm, setSponsorshipForm] = useState<SponsorshipFormData>({ amount: 0 });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Fetch sponsorship opportunities
  const { data: opportunities, isLoading } = useQuery({
    queryKey: ['sponsorship-opportunities', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase.rpc('get_sponsorship_opportunities', {
        p_brand_id: user.id
      });
      
      if (error) throw error;
      return data as SponsorshipOpportunity[];
    },
    enabled: !!user?.id
  });

  // Create sponsorship mutation
  const createSponsorshipMutation = useMutation({
    mutationFn: async ({ opportunity, amount }: { opportunity: SponsorshipOpportunity; amount: number }) => {
      if (!user?.id) throw new Error('Not authenticated');
      
      const { data, error } = await supabase.rpc('create_brand_sponsorship', {
        p_brand_id: user.id,
        p_community_id: opportunity.community_id,
        p_need_id: opportunity.need_id,
        p_amount: amount
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Sponsorship request submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['sponsorship-opportunities'] });
      setIsDialogOpen(false);
      setSponsorshipForm({ amount: 0 });
      setSelectedOpportunity(null);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to submit sponsorship');
    }
  });

  const handleSponsorshipSubmit = () => {
    if (!selectedOpportunity || sponsorshipForm.amount <= 0) {
      toast.error('Please enter a valid sponsorship amount');
      return;
    }

    createSponsorshipMutation.mutate({
      opportunity: selectedOpportunity,
      amount: sponsorshipForm.amount
    });
  };

  const calculateCommission = (amount: number) => {
    return amount * 0.15; // 15% commission
  };

  const calculateCommunityReceives = (amount: number) => {
    return amount - calculateCommission(amount);
  };

  const getProgressPercentage = (current: number, goal: number) => {
    return Math.min((current / goal) * 100, 100);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading opportunities...</span>
      </div>
    );
  }

  if (!opportunities || opportunities.length === 0) {
    return (
      <div className="text-center py-8">
        <Target className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Sponsorship Opportunities</h3>
        <p className="text-muted-foreground">Check back later for new community funding needs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Sponsorship Opportunities</h2>
        <p className="text-muted-foreground">
          Support communities and earn certifications while making a positive impact
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {opportunities.map((opportunity) => {
          const progressPercentage = getProgressPercentage(opportunity.current_funding, opportunity.funding_goal);
          const remainingAmount = opportunity.funding_goal - opportunity.current_funding;

          return (
            <Card key={opportunity.need_id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2">{opportunity.need_title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{opportunity.community_name}</p>
                  </div>
                  <Badge variant="secondary" className="ml-2">
                    <Users className="w-3 h-3 mr-1" />
                    {opportunity.member_count}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {opportunity.need_description}
                </p>
                
                {/* Funding Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Funding Progress</span>
                    <span className="font-medium">
                      ${opportunity.current_funding.toLocaleString()} / ${opportunity.funding_goal.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    ${remainingAmount.toLocaleString()} remaining needed
                  </p>
                </div>

                <Dialog open={isDialogOpen && selectedOpportunity?.need_id === opportunity.need_id} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full"
                      onClick={() => setSelectedOpportunity(opportunity)}
                    >
                      <Heart className="w-4 h-4 mr-2" />
                      Sponsor This Need
                    </Button>
                  </DialogTrigger>
                  
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Sponsor: {opportunity.need_title}</DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="amount">Sponsorship Amount ($)</Label>
                        <Input
                          id="amount"
                          type="number"
                          min="1"
                          value={sponsorshipForm.amount || ''}
                          onChange={(e) => setSponsorshipForm({ ...sponsorshipForm, amount: Number(e.target.value) })}
                          placeholder="Enter amount..."
                        />
                      </div>

                      {sponsorshipForm.amount > 0 && (
                        <div className="bg-muted p-4 rounded-lg space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Sponsorship Amount:</span>
                            <span className="font-medium">${sponsorshipForm.amount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Platform Commission (15%):</span>
                            <span>-${calculateCommission(sponsorshipForm.amount).toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm font-medium border-t pt-2">
                            <span>Community Receives:</span>
                            <span className="text-primary">${calculateCommunityReceives(sponsorshipForm.amount).toLocaleString()}</span>
                          </div>
                        </div>
                      )}

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                          <div className="text-sm">
                            <p className="font-medium text-blue-900">What you'll get:</p>
                            <ul className="text-blue-700 mt-1 space-y-1">
                              <li>• Bronze certification from {opportunity.community_name}</li>
                              <li>• Verified conscious brand status</li>
                              <li>• Immediate visibility on the conscious brands map</li>
                              <li>• Impact report and recognition</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          className="flex-1"
                          onClick={handleSponsorshipSubmit}
                          disabled={createSponsorshipMutation.isPending || sponsorshipForm.amount <= 0}
                        >
                          {createSponsorshipMutation.isPending ? 'Submitting...' : 'Submit Sponsorship'}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="bg-muted p-6 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm">
            <h4 className="font-medium mb-2">How Brand Sponsorship Works</h4>
            <ol className="space-y-1 text-muted-foreground">
              <li>1. Choose a community need that aligns with your brand values</li>
              <li>2. Submit your sponsorship amount (we take a 15% platform fee)</li>
              <li>3. Community admins review and approve your sponsorship</li>
              <li>4. Upon approval, you receive instant certification and map visibility</li>
              <li>5. Track your impact through detailed reports</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SponsorshipOpportunities;