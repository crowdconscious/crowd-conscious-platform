import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AddBusinessLocation from './AddBusinessLocation';

interface AddBusinessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddBusinessModal: React.FC<AddBusinessModalProps> = ({ open, onOpenChange }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Business</DialogTitle>
        </DialogHeader>
        <AddBusinessLocation onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default AddBusinessModal;
