
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface ActivePollsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  activePolls: Array<{
    id: string;
    question: string;
    description?: string;
    created_at: string;
  }> | undefined;
  onCreatePoll: () => void;
}

const ActivePollsDialog: React.FC<ActivePollsDialogProps> = ({
  isOpen,
  onClose,
  activePolls,
  onCreatePoll
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle>Active Organization Polls</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {activePolls && activePolls.length > 0 ? (
            activePolls.map((poll) => (
              <div key={poll.id} className="p-3 bg-gray-800 rounded-lg">
                <h4 className="font-medium mb-1">{poll.question}</h4>
                <p className="text-sm text-gray-400 mb-2">{poll.description}</p>
                <p className="text-xs text-gray-500">
                  Created: {new Date(poll.created_at).toLocaleDateString()}
                </p>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-center py-4">No active polls</p>
          )}
          <Button 
            onClick={() => {
              onClose();
              onCreatePoll();
            }}
            className="w-full bg-teal-600 hover:bg-teal-700"
          >
            <Plus className="w-4 h-4 mr-1" />
            Create New Poll
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ActivePollsDialog;
