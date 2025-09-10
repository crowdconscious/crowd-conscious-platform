
import React from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, CheckCircle, XCircle, Trash2, UserPlus, UserCog, SlidersHorizontal } from 'lucide-react';
import { useBusinessMemberActions } from '@/hooks/useBusinessMemberActions';
import MemberPermissionsDialog from './MemberPermissionsDialog';

interface Member {
    id: string;
    role: 'owner' | 'admin' | 'member';
    status: 'pending' | 'accepted' | 'declined';
    can_create_polls: boolean;
    can_apply_for_certifications: boolean;
    can_post_as_org: boolean;
    profiles: {
        id: string;
        full_name: string | null;
    } | null;
}
interface MemberActionsProps {
    member: Member;
    currentUserId: string;
}

const MemberActions: React.FC<MemberActionsProps> = ({ member, currentUserId }) => {
  const { updateMemberMutation, removeMemberMutation } = useBusinessMemberActions();
  const isLoading = updateMemberMutation.isPending || removeMemberMutation.isPending;
  const [isPermissionsDialogOpen, setPermissionsDialogOpen] = React.useState(false);

  if (member.role === 'owner') {
    return <span className="text-xs text-gray-500">Owner</span>;
  }
  
  if (member.profiles?.id === currentUserId) {
    return <span className="text-xs text-gray-500">This is you</span>;
  }
  
  const handleUpdate = (updates: { status?: 'accepted' | 'declined', role?: 'admin' | 'member' }) => {
    updateMemberMutation.mutate({ memberId: member.id, ...updates });
  };
  
  const handleRemove = () => {
    if (window.confirm('Are you sure you want to remove this member?')) {
      removeMemberMutation.mutate(member.id);
    }
  };

  return (
    <>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0" disabled={isLoading}>
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700 text-white">
                {member.status === 'pending' && (
                    <>
                        <DropdownMenuItem onClick={() => handleUpdate({ status: 'accepted' })} className="hover:!bg-gray-700">
                            <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                            <span>Approve Request</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdate({ status: 'declined' })} className="hover:!bg-gray-700">
                            <XCircle className="mr-2 h-4 w-4 text-orange-500" />
                            <span>Decline Request</span>
                        </DropdownMenuItem>
                    </>
                )}
                
                {member.status === 'accepted' && (
                    <>
                        <DropdownMenuSeparator className="bg-gray-700"/>
                        {member.role === 'member' && (
                            <DropdownMenuItem onClick={() => handleUpdate({ role: 'admin' })} className="hover:!bg-gray-700">
                                <UserPlus className="mr-2 h-4 w-4" />
                                <span>Make Admin</span>
                            </DropdownMenuItem>
                        )}
                        {member.role === 'admin' && (
                             <DropdownMenuItem onClick={() => handleUpdate({ role: 'member' })} className="hover:!bg-gray-700">
                                <UserCog className="mr-2 h-4 w-4" />
                                <span>Make Member</span>
                            </DropdownMenuItem>
                        )}
                        {member.role === 'member' && (
                            <DropdownMenuItem onClick={() => setPermissionsDialogOpen(true)} className="hover:!bg-gray-700">
                                <SlidersHorizontal className="mr-2 h-4 w-4" />
                                <span>Manage Permissions</span>
                            </DropdownMenuItem>
                        )}
                    </>
                )}
                
                <DropdownMenuSeparator className="bg-gray-700"/>

                <DropdownMenuItem onClick={handleRemove} className="text-red-500 focus:bg-red-500/10 focus:text-red-500">
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>Remove Member</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
        {member.status === 'accepted' && member.role === 'member' && (
            <MemberPermissionsDialog 
                member={member} 
                isOpen={isPermissionsDialogOpen} 
                onOpenChange={setPermissionsDialogOpen} 
            />
        )}
    </>
  );
};

export default MemberActions;

