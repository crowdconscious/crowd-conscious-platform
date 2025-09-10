
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface PendingRequestsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  pendingRequests: Array<{
    id: string;
    created_at: string;
    profile: {
      full_name?: string;
      email?: string;
    } | null;
  }> | undefined;
  onMemberAction: (memberId: string, action: 'accept' | 'decline') => void;
}

const PendingRequestsDialog: React.FC<PendingRequestsDialogProps> = ({
  isOpen,
  onClose,
  pendingRequests,
  onMemberAction
}) => {
  const handleAccept = async (memberId: string) => {
    console.log('Accept button clicked for member:', memberId);
    try {
      await onMemberAction(memberId, 'accept');
    } catch (error) {
      console.error('Error accepting member:', error);
    }
  };

  const handleDecline = async (memberId: string) => {
    console.log('Decline button clicked for member:', memberId);
    try {
      await onMemberAction(memberId, 'decline');
    } catch (error) {
      console.error('Error declining member:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle>Pending Membership Requests</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {pendingRequests && pendingRequests.length > 0 ? (
            pendingRequests.map((request) => (
              <div key={request.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                <div>
                  <p className="font-medium">{request.profile?.full_name || 'Unknown User'}</p>
                  <p className="text-sm text-gray-400">{request.profile?.email}</p>
                  <p className="text-xs text-gray-500">
                    Requested: {new Date(request.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleAccept(request.id)}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Accept
                  </Button>
                  <Button 
                    onClick={() => handleDecline(request.id)}
                    size="sm"
                    variant="destructive"
                  >
                    Decline
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-center py-4">No pending requests</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PendingRequestsDialog;
