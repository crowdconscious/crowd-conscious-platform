import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import AddBrandLocation from './AddBrandLocation';

interface AddBrandModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddBrandModal: React.FC<AddBrandModalProps> = ({ open, onOpenChange }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Brand</DialogTitle>
        </DialogHeader>
        <AddBrandLocation onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default AddBrandModal;
