import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Search, Crown, Shield, User, Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Member {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  role: 'creator' | 'collaborator' | 'validator' | 'member';
  joinedAt: string;
  votingPower: number;
  contributions: number;
}

interface CommunityMembersProps {
  certificationId: string;
}

const CommunityMembers: React.FC<CommunityMembersProps> = ({ certificationId }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        // Get collaborators
        const { data: collaborators } = await supabase
          .from('certification_collaborators')
          .select(`
            user_id,
            created_at,
            profiles!inner(
              id,
              full_name,
              email,
              avatar_url
            )
          `)
          .eq('certification_id', certificationId);

        // Get creator
        const { data: certification } = await supabase
          .from('certifications')
          .select(`
            created_by,
            profiles!inner(
              id,
              full_name,
              email,
              avatar_url
            )
          `)
          .eq('id', certificationId)
          .single();

        const membersList: Member[] = [];

        // Add creator
        if (certification?.profiles) {
          const creatorProfile = certification.profiles as any;
          membersList.push({
            id: creatorProfile.id,
            name: creatorProfile.full_name || 'Community Creator',
            email: creatorProfile.email || '',
            avatar_url: creatorProfile.avatar_url,
            role: 'creator',
            joinedAt: new Date().toISOString(), // Mock data
            votingPower: 100,
            contributions: Math.floor(Math.random() * 50) + 20
          });
        }

        // Add collaborators
        collaborators?.forEach((collab: any) => {
          const collabProfile = collab.profiles;
          if (collabProfile && collabProfile.id !== (certification?.profiles as any)?.id) {
            membersList.push({
              id: collabProfile.id,
              name: collabProfile.full_name || 'Community Member',
              email: collabProfile.email || '',
              avatar_url: collabProfile.avatar_url,
              role: 'collaborator',
              joinedAt: collab.created_at,
              votingPower: 75,
              contributions: Math.floor(Math.random() * 30) + 10
            });
          }
        });

        // Add some mock members for demonstration
        const mockMembers: Member[] = [
          {
            id: 'mock-1',
            name: 'Sarah Chen',
            email: 'sarah@example.com',
            role: 'validator',
            joinedAt: '2024-01-15T00:00:00Z',
            votingPower: 50,
            contributions: 15
          },
          {
            id: 'mock-2',
            name: 'Miguel Rodriguez',
            email: 'miguel@example.com',
            role: 'member',
            joinedAt: '2024-02-01T00:00:00Z',
            votingPower: 25,
            contributions: 8
          },
          {
            id: 'mock-3',
            name: 'Dr. Emily Watson',
            email: 'emily@example.com',
            role: 'validator',
            joinedAt: '2024-01-20T00:00:00Z',
            votingPower: 60,
            contributions: 22
          }
        ];

        setMembers([...membersList, ...mockMembers]);
      } catch (error) {
        console.error('Error fetching members:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, [certificationId]);

  const getRoleIcon = (role: Member['role']) => {
    switch (role) {
      case 'creator':
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'collaborator':
        return <Shield className="w-4 h-4 text-blue-500" />;
      case 'validator':
        return <Star className="w-4 h-4 text-purple-500" />;
      case 'member':
        return <User className="w-4 h-4 text-medium-contrast" />;
    }
  };

  const getRoleColor = (role: Member['role']) => {
    switch (role) {
      case 'creator':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'collaborator':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'validator':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'member':
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 border-gray-200';
    }
  };

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Card className="border-border">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-32"></div>
                  <div className="h-3 bg-gray-300 rounded w-24"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Community Members ({members.length})</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search members..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={member.avatar_url} />
                    <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{member.name}</h4>
                      {getRoleIcon(member.role)}
                    </div>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {new Date(member.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="text-sm font-medium">Voting Power: {member.votingPower}</div>
                    <div className="text-xs text-muted-foreground">{member.contributions} contributions</div>
                  </div>
                  <Badge variant="outline" className={getRoleColor(member.role)}>
                    {member.role}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
          
          {filteredMembers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No members found matching your search.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Member Role Legend */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Member Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center space-x-2">
              <Crown className="w-4 h-4 text-yellow-500" />
              <div>
                <div className="font-medium text-sm">Creator</div>
                <div className="text-xs text-muted-foreground">Community founder</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-4 h-4 text-blue-500" />
              <div>
                <div className="font-medium text-sm">Collaborator</div>
                <div className="text-xs text-muted-foreground">Co-manages community</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 text-purple-500" />
              <div>
                <div className="font-medium text-sm">Validator</div>
                <div className="text-xs text-muted-foreground">Validates businesses</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-medium-contrast" />
              <div>
                <div className="font-medium text-sm">Member</div>
                <div className="text-xs text-muted-foreground">Participates in governance</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommunityMembers;