import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Community {
  id: string;
  name: string;
  description: string;
  member_count: number;
  is_active: boolean;
  created_at: string;
}

const CommunityManagementTable: React.FC = () => {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCommunities();
  }, []);

  const fetchCommunities = async () => {
    try {
      const { data, error } = await supabase
        .from('communities')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCommunities(data || []);
    } catch (error) {
      console.error('Error fetching communities:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCommunityStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('communities')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      
      setCommunities(prev => 
        prev.map(community => 
          community.id === id 
            ? { ...community, is_active: !currentStatus }
            : community
        )
      );
    } catch (error) {
      console.error('Error updating community status:', error);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading communities...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Community Management</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {communities.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No communities found</p>
          ) : (
            communities.map((community) => (
              <div key={community.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium text-foreground">{community.name}</h4>
                  <p className="text-sm text-muted-foreground">{community.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary">{community.member_count} members</Badge>
                    <Badge variant={community.is_active ? "default" : "destructive"}>
                      {community.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleCommunityStatus(community.id, community.is_active)}
                  >
                    {community.is_active ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CommunityManagementTable;