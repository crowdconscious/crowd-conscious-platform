
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useBusinessMemberActions } from '@/hooks/useBusinessMemberActions';
import { Loader2 } from 'lucide-react';

interface Member {
    id: string;
    role: 'owner' | 'admin' | 'member';
    can_create_polls: boolean;
    can_apply_for_certifications: boolean;
    can_post_as_org: boolean;
    profiles: {
        full_name: string | null;
    } | null;
}

interface MemberPermissionsDialogProps {
    member: Member;
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
}

const MemberPermissionsDialog: React.FC<MemberPermissionsDialogProps> = ({ member, isOpen, onOpenChange }) => {
    const { updateMemberMutation } = useBusinessMemberActions();
    const [permissions, setPermissions] = useState({
        can_create_polls: member.can_create_polls,
        can_apply_for_certifications: member.can_apply_for_certifications,
        can_post_as_org: member.can_post_as_org,
    });

    const handlePermissionChange = (permission: keyof typeof permissions, value: boolean) => {
        setPermissions(prev => ({ ...prev, [permission]: value }));
    };

    const handleSaveChanges = () => {
        updateMemberMutation.mutate(
            { memberId: member.id, ...permissions },
            { onSuccess: () => onOpenChange(false) }
        );
    };
    
    React.useEffect(() => {
        if (isOpen) {
            setPermissions({
                can_create_polls: member.can_create_polls,
                can_apply_for_certifications: member.can_apply_for_certifications,
                can_post_as_org: member.can_post_as_org,
            });
        }
    }, [isOpen, member]);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="bg-gray-900 border-gray-700 text-white">
                <DialogHeader>
                    <DialogTitle>Manage Permissions for {member.profiles?.full_name || 'Member'}</DialogTitle>
                    <DialogDescription className="text-gray-400">
                        Set what this member can do on behalf of the organization.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-6">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="can_create_polls" className="flex flex-col space-y-1 pr-4">
                            <span>Create Polls</span>
                            <span className="font-normal leading-snug text-gray-400 text-sm">
                                Allow member to create and manage polls for the business.
                            </span>
                        </Label>
                        <Switch
                            id="can_create_polls"
                            checked={permissions.can_create_polls}
                            onCheckedChange={(value) => handlePermissionChange('can_create_polls', value)}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <Label htmlFor="can_apply_for_certifications" className="flex flex-col space-y-1 pr-4">
                            <span>Apply for Certifications</span>
                             <span className="font-normal leading-snug text-gray-400 text-sm">
                                Allow member to submit certification applications for the business.
                            </span>
                        </Label>
                        <Switch
                            id="can_apply_for_certifications"
                            checked={permissions.can_apply_for_certifications}
                            onCheckedChange={(value) => handlePermissionChange('can_apply_for_certifications', value)}
                        />
                    </div>
                    <div className="flex items-center justify-between">
                         <Label htmlFor="can_post_as_org" className="flex flex-col space-y-1 pr-4">
                            <span>Post as Organization</span>
                             <span className="font-normal leading-snug text-gray-400 text-sm">
                                Allow member to create posts in the community feed as the business.
                            </span>
                        </Label>
                        <Switch
                            id="can_post_as_org"
                            checked={permissions.can_post_as_org}
                            onCheckedChange={(value) => handlePermissionChange('can_post_as_org', value)}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} className="bg-transparent border-gray-600 hover:bg-gray-800">Cancel</Button>
                    <Button onClick={handleSaveChanges} disabled={updateMemberMutation.isPending}>
                        {updateMemberMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default MemberPermissionsDialog;
