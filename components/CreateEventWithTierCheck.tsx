
import React from 'react';
import CreateEvent from './CreateEvent';

interface CreateEventWithTierCheckProps {
  onClose?: () => void;
}

const CreateEventWithTierCheck: React.FC<CreateEventWithTierCheckProps> = ({ onClose }) => {
  return <CreateEvent onClose={onClose} />;
};

export default CreateEventWithTierCheck;
