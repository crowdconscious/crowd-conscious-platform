import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Users, MapPin, Calendar, Target, Award, Handshake } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { CORE_VALUES } from '@/constants/coreValues';
import { toast } from 'sonner';
import NewLayout from '@/components/NewLayout';
import CommunityNeedsBoard from './CommunityNeedsBoard';
import JoinCommunityButton from './JoinCommunityButton';

interface Community {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  core_values: string[] | null;
  member_count: number | null;
  treasury_amount: number | null;
  created_at: string | null;
  creator_id: string;
  invitation_rules: any;
  is_active: boolean | null;
}

const CommunityPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [community, setCommunity] = useState<Community | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (id) {
      fetchCommunity();
    }
  }, [id]);

  const fetchCommunity = async () => {
    try {
      const { data, error } = await supabase
        .from('communities')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setCommunity(data);
    } catch (error: any) {
      console.error('Error fetching community:', error);
      toast.error('Failed to load community');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <NewLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading community...</p>
          </div>
        </div>
      </NewLayout>
    );
  }

  if (!community) {
    return (
      <NewLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Community Not Found</h2>
            <p className="text-muted-foreground">The community you're looking for doesn't exist.</p>
          </div>
        </div>
      </NewLayout>
    );
  }

  return (
    <NewLayout>
      <div className="min-h-screen">
        {/* Hero Section */}
        <div className="relative">
          {community.image_url ? (
            <img
              src={community.image_url}
              alt={community.name}
              className="w-full h-64 object-cover"
            />
          ) : (
            <div className="w-full h-64 bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
              <Users size={64} className="text-primary/50" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold mb-4">{community.name}</h1>
              <p className="text-xl text-white/90 mb-4 max-w-3xl">{community.description}</p>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {community.core_values?.map(valueId => {
                  const value = CORE_VALUES.find(v => v.id === valueId);
                  if (!value) return null;
                  const IconComponent = value.icon;
                  
                  return (
                    <Badge key={valueId} variant="secondary" className="flex items-center gap-2 bg-white/10 text-white border-white/20">
                      <IconComponent size={14} />
                      {value.name}
                    </Badge>
                  );
                })}
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6 text-white/80">
                  <div className="flex items-center gap-2">
                    <Users size={16} />
                    <span>{community.member_count} members</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={16} />
                    <span>Since {community.created_at ? new Date(community.created_at).getFullYear() : 'Unknown'}</span>
                  </div>
                  {(community.treasury_amount || 0) > 0 && (
                    <div className="flex items-center gap-2">
                      <Target size={16} />
                      <span>${(community.treasury_amount || 0).toLocaleString()} raised</span>
                    </div>
                  )}
                </div>
                
                <JoinCommunityButton community={community} onUpdate={fetchCommunity} />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b bg-card">
          <div className="max-w-4xl mx-auto px-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-6 bg-transparent">
                <TabsTrigger value="overview" className="flex items-center gap-2">
                  <Users size={16} />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="needs" className="flex items-center gap-2">
                  <Target size={16} />
                  Needs
                </TabsTrigger>
                <TabsTrigger value="actions" className="flex items-center gap-2">
                  <Award size={16} />
                  Actions
                </TabsTrigger>
                <TabsTrigger value="members" className="flex items-center gap-2">
                  <Users size={16} />
                  Members
                </TabsTrigger>
                <TabsTrigger value="governance" className="flex items-center gap-2">
                  <Users size={16} />
                  Governance
                </TabsTrigger>
                <TabsTrigger value="partners" className="flex items-center gap-2">
                  <Handshake size={16} />
                  Partners
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Tab Content */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <Tabs value={activeTab}>
            <TabsContent value="overview" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Community Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Total Members</span>
                      <span className="font-semibold">{community.member_count}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Funds Raised</span>
                      <span className="font-semibold">${(community.treasury_amount || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Created</span>
                      <span className="font-semibold">{community.created_at ? new Date(community.created_at).toLocaleDateString() : 'Unknown'}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Core Values</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {community.core_values?.map(valueId => {
                        const value = CORE_VALUES.find(v => v.id === valueId);
                        if (!value) return null;
                        const IconComponent = value.icon;
                        
                        return (
                          <div key={valueId} className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-full">
                              <IconComponent size={16} className="text-primary" />
                            </div>
                            <div>
                              <div className="font-medium">{value.name}</div>
                              <div className="text-sm text-muted-foreground">{value.description}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="needs">
              <CommunityNeedsBoard communityId={community.id} />
            </TabsContent>

            <TabsContent value="actions" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Community Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      View and manage community initiatives, events, and collaborative actions.
                    </p>
                    <Button 
                      onClick={() => window.location.href = `/community/${community.id}/actions`}
                      className="flex items-center gap-2"
                    >
                      <Award size={16} />
                      View Actions Board
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="members" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Community Members</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Member list and management will be displayed here.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="governance" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Community Governance</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Governance tools and voting will be displayed here.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="partners" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Community Partners</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Partner organizations and collaborations will be displayed here.</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </NewLayout>
  );
};

export default CommunityPage;