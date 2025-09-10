
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useBusinessMembers } from '@/hooks/useBusinessMembers';
import PollsSection from './community/PollsSection';
import ActivityFeed from './community/ActivityFeed';
import OrganizationPolls from './organization/OrganizationPolls';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import RightSidebar from './community/RightSidebar';
import { useIsMobile } from '@/hooks/use-mobile';

const Community = () => {
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);
  const { data: businessData } = useBusinessMembers();
  const isMobile = useIsMobile();
  
  React.useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        const { data } = await supabase
          .from('profiles')
          .select('user_type')
          .eq('id', user.id)
          .single();
        setUserProfile(data);
      };
      fetchProfile();
    }
  }, [user]);

  const isPremiumUser = userProfile?.user_type === 'pro';
  
  // Check if user is associated with the business
  const isBusinessMember = businessData?.business && businessData?.membership;

  return (
    <div className={`space-y-6 ${isMobile ? 'px-2' : ''}`}>
      <div className={`text-center space-y-2 ${isMobile ? 'px-2' : ''}`}>
        <h2 className={`font-bold text-zinc-50 ${isMobile ? 'text-2xl' : 'text-3xl'}`}>Conscious Hub</h2>
        <p className={`text-zinc-50 ${isMobile ? 'text-sm' : ''}`}>Connect, share, and grow together towards a sustainable future</p>
      </div>

      <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
        <div className={`space-y-6 ${isMobile ? '' : 'lg:col-span-2'}`}>
          <Tabs defaultValue="feed" className="w-full">
            <TabsList className={`grid w-full ${isMobile ? 'grid-cols-3 text-sm' : 'grid-cols-3'}`}>
              <TabsTrigger value="feed" className={isMobile ? 'text-xs py-2' : ''}>Feed</TabsTrigger>
              <TabsTrigger value="polls" className={isMobile ? 'text-xs py-2' : ''}>Polls</TabsTrigger>
              <TabsTrigger 
                value="orgs" 
                disabled={!isBusinessMember}
                className={isMobile ? 'text-xs py-2' : ''}
              >
                {isMobile ? 'Orgs' : 'Organizations'}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="feed" className="space-y-6">
              <ActivityFeed isPremiumUser={isPremiumUser} />
            </TabsContent>

            <TabsContent value="polls" className="space-y-6">
              <PollsSection isPremiumUser={isPremiumUser} />
            </TabsContent>

            <TabsContent value="orgs" className="space-y-6">
              {businessData?.business && isBusinessMember && (
                <OrganizationPolls
                  businessId={businessData.business.id}
                  businessName={businessData.business.name}
                  canCreatePolls={businessData.membership.role === 'admin' || businessData.membership.role === 'owner'}
                />
              )}
            </TabsContent>
          </Tabs>
        </div>

        {!isMobile && (
          <div className="space-y-6">
            <RightSidebar />
          </div>
        )}
      </div>
    </div>
  );
};

export default Community;
