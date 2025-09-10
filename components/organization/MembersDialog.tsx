
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface MembersDialogProps {
  isOpen: boolean;
  onClose: () => void;
  totalMembers: number;
  onViewFullManagement: () => void;
}

const MembersDialog: React.FC<MembersDialogProps> = ({
  isOpen,
  onClose,
  totalMembers,
  onViewFullManagement
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle>Organization Members</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <p className="text-gray-400">Total Members: {totalMembers}</p>
          <Button 
            onClick={() => {
              onClose();
              onViewFullManagement();
            }}
            className="w-full"
          >
            View Full Member Management
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MembersDialog;
