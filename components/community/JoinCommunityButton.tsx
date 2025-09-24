import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Lock, Mail, Check, Clock, UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface Community {
  id: string;
  name: string;
  invitation_rules: {
    type: 'open' | 'application' | 'invite';
    requires_approval?: boolean;
  };
}

interface JoinCommunityButtonProps {
  community: Community;
  onUpdate?: () => void;
}

type MembershipStatus = 'not_member' | 'member' | 'pending' | 'rejected';

const JoinCommunityButton: React.FC<JoinCommunityButtonProps> = ({ community, onUpdate }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<MembershipStatus>('not_member');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      checkMembershipStatus();
    }
  }, [user, community.id]);

  const checkMembershipStatus = async () => {
    try {
      // Check if user is already a member
      const { data: membership } = await supabase
        .from('community_stakeholders')
        .select('*')
        .eq('community_id', community.id)
        .eq('user_id', user?.id)
        .eq('is_active', true)
        .single();

      if (membership) {
        setStatus('member');
        return;
      }

      // Check if user has a pending application
      const { data: application } = await supabase
        .from('community_membership_applications')
        .select('*')
        .eq('community_id', community.id)
        .eq('applicant_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (application) {
        setStatus(application.status === 'pending' ? 'pending' : 'rejected');
      }
    } catch (error) {
      // User is not a member and has no application
      setStatus('not_member');
    }
  };

  const handleJoin = async () => {
    if (!user) {
      toast.error('Please sign in to join this community');
      return;
    }

    setLoading(true);
    try {
      const membershipType = community.invitation_rules?.type || 'open';

      if (membershipType === 'open') {
        // Direct join for open communities
        const { error } = await supabase
          .from('community_stakeholders')
          .insert({
            community_id: community.id,
            user_id: user.id,
            role: 'member',
            voting_power: 1,
            is_active: true,
            joined_at: new Date().toISOString()
          });

        if (error) throw error;
        
        setStatus('member');
        toast.success(`Welcome to ${community.name}!`);
        onUpdate?.();
      } else if (membershipType === 'application') {
        // Create application for communities requiring approval
        const { error } = await supabase
          .from('community_membership_applications')
          .insert({
            community_id: community.id,
            applicant_id: user.id,
            status: 'pending',
            motivation: 'Application submitted via community page',
            guidelines_accepted: true
          });

        if (error) throw error;
        
        setStatus('pending');
        toast.success('Application submitted! You\'ll be notified when it\'s reviewed.');
      } else {
        // Invite-only communities
        toast.info('This community is invite-only. You need an invitation to join.');
      }
    } catch (error: any) {
      console.error('Error joining community:', error);
      toast.error(error.message || 'Failed to join community');
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('community_stakeholders')
        .update({ is_active: false })
        .eq('community_id', community.id)
        .eq('user_id', user.id);

      if (error) throw error;
      
      setStatus('not_member');
      toast.success(`You've left ${community.name}`);
      onUpdate?.();
    } catch (error: any) {
      console.error('Error leaving community:', error);
      toast.error('Failed to leave community');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
        Sign in to Join
      </Button>
    );
  }

  const membershipType = community.invitation_rules?.type || 'open';

  const getButtonConfig = () => {
    switch (status) {
      case 'member':
        return {
          text: 'Member',
          icon: Check,
          variant: 'default' as const,
          onClick: handleLeave,
          className: 'bg-green-600 hover:bg-red-600 text-white'
        };
      case 'pending':
        return {
          text: 'Application Pending',
          icon: Clock,
          variant: 'outline' as const,
          onClick: undefined,
          className: 'border-yellow-500 text-yellow-500 cursor-not-allowed'
        };
      case 'rejected':
        return {
          text: 'Application Rejected',
          icon: Lock,
          variant: 'outline' as const,
          onClick: undefined,
          className: 'border-red-500 text-red-500 cursor-not-allowed'
        };
      default:
        const config = {
          open: {
            text: 'Join Community',
            icon: UserPlus,
            variant: 'default' as const
          },
          application: {
            text: 'Apply to Join',
            icon: Lock,
            variant: 'default' as const
          },
          invite: {
            text: 'Invite Only',
            icon: Mail,
            variant: 'outline' as const
          }
        };
        
        const typeConfig = config[membershipType];
        return {
          ...typeConfig,
          onClick: membershipType !== 'invite' ? handleJoin : undefined,
          className: membershipType === 'invite' ? 'cursor-not-allowed' : 'bg-white text-black hover:bg-gray-100'
        };
    }
  };

  const buttonConfig = getButtonConfig();
  const IconComponent = buttonConfig.icon;

  return (
    <div className="flex items-center gap-3">
      {membershipType !== 'open' && (
        <Badge variant="secondary" className="flex items-center gap-1 bg-white/10 text-white border-white/20">
          {membershipType === 'application' && <Lock size={12} />}
          {membershipType === 'invite' && <Mail size={12} />}
          {membershipType === 'application' ? 'Application Required' : 'Invite Only'}
        </Badge>
      )}
      
      <Button
        onClick={buttonConfig.onClick}
        variant={buttonConfig.variant}
        disabled={loading || !buttonConfig.onClick}
        className={`flex items-center gap-2 ${buttonConfig.className}`}
      >
        <IconComponent size={16} />
        {loading ? 'Processing...' : buttonConfig.text}
      </Button>
    </div>
  );
};

export default JoinCommunityButton;