
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import MemberActions from './MemberActions';
import { Shield, FileText, MessageSquare } from 'lucide-react';

type Member = {
    id: string;
    role: 'owner' | 'admin' | 'member';
    status: 'pending' | 'accepted' | 'declined';
    created_at: string;
    can_create_polls: boolean;
    can_apply_for_certifications: boolean;
    can_post_as_org: boolean;
    profiles: {
        id: string;
        full_name: string | null;
        email: string | null;
    } | null;
}

interface MembersTableProps {
    members: Member[];
    currentUserId: string;
}

const MembersTable: React.FC<MembersTableProps> = ({ members, currentUserId }) => {
    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'accepted': return 'default';
            case 'pending': return 'secondary';
            case 'declined': return 'destructive';
            default: return 'outline';
        }
    };
  return (
    <Table>
      <TableHeader>
          <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Permissions</TableHead>
              <TableHead>Joined At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
          </TableRow>
      </TableHeader>
      <TableBody>
        {members.length === 0 ? (
            <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                    No members found.
                </TableCell>
            </TableRow>
        ) : (
            members.map(member => (
              <TableRow key={member.id}>
                <TableCell className="font-medium text-white">{member.profiles?.full_name || 'N/A'}</TableCell>
                <TableCell className="text-gray-300">{member.profiles?.email || 'N/A'}</TableCell>
                <TableCell><Badge variant={getStatusVariant(member.status)} className="capitalize">{member.status}</Badge></TableCell>
                <TableCell className="capitalize text-gray-300">{member.role}</TableCell>
                <TableCell>
                    <div className="flex items-center space-x-2">
                        {member.role === 'owner' || member.role === 'admin' ? (
                            <Badge variant="secondary" className="bg-gray-700 text-gray-300">All</Badge>
                        ) : (
                            <>
                                <span title="Can create polls">
                                    <MessageSquare className={`h-4 w-4 ${member.can_create_polls ? 'text-teal-400' : 'text-gray-600'}`} />
                                </span>
                                <span title="Can apply for certifications">
                                    <FileText className={`h-4 w-4 ${member.can_apply_for_certifications ? 'text-teal-400' : 'text-gray-600'}`} />
                                </span>
                                <span title="Can post as organization">
                                    <Shield className={`h-4 w-4 ${member.can_post_as_org ? 'text-teal-400' : 'text-gray-600'}`} />
                                </span>
                            </>
                        )}
                    </div>
                </TableCell>
                <TableCell className="text-gray-400">{new Date(member.created_at).toLocaleDateString()}</TableCell>
                <TableCell className="text-right">
                    <MemberActions member={member} currentUserId={currentUserId} />
                </TableCell>
              </TableRow>
            ))
        )}
      </TableBody>
    </Table>
  );
};

export default MembersTable;
