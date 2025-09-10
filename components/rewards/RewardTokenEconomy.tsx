import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Coins, Building2, User, TrendingUp } from 'lucide-react';
import RewardPoolDisplay from './RewardPoolDisplay';
import BrandPartnershipTracking from './BrandPartnershipTracking';
import MemberRewardsDashboard from './MemberRewardsDashboard';
import { useAuth } from '@/contexts/AuthContext';

interface RewardTokenEconomyProps {
  communityId: string;
  isManager: boolean;
}

const RewardTokenEconomy: React.FC<RewardTokenEconomyProps> = ({ 
  communityId, 
  isManager 
}) => {
  const [activeTab, setActiveTab] = useState('pool');
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="h-6 w-6 text-primary" />
            Reward & Token Economy
          </CardTitle>
          <p className="text-muted-foreground">
            Community-driven reward distribution and brand partnership revenue sharing
          </p>
        </CardHeader>
      </Card>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pool" className="flex items-center gap-2">
            <Coins className="h-4 w-4" />
            Reward Pool
          </TabsTrigger>
          <TabsTrigger value="partnerships" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Partnerships
          </TabsTrigger>
          <TabsTrigger value="rewards" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            My Rewards
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pool" className="space-y-6">
          <RewardPoolDisplay communityId={communityId} />
        </TabsContent>

        <TabsContent value="partnerships" className="space-y-6">
          <BrandPartnershipTracking 
            communityId={communityId} 
            isManager={isManager} 
          />
        </TabsContent>

        <TabsContent value="rewards" className="space-y-6">
          <MemberRewardsDashboard communityId={communityId} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RewardTokenEconomy;