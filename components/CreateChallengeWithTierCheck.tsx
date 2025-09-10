
import React from 'react';
import CreateChallenge from './CreateChallenge';

interface CreateChallengeWithTierCheckProps {
  onClose?: () => void;
}

const CreateChallengeWithTierCheck: React.FC<CreateChallengeWithTierCheckProps> = ({ onClose }) => {
  return <CreateChallenge onClose={onClose} />;
};

export default CreateChallengeWithTierCheck;
