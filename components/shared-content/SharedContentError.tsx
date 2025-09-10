
import React from 'react';
import { Button } from '@/components/ui/button';

interface SharedContentErrorProps {
  title: string;
  message: string;
}

const SharedContentError: React.FC<SharedContentErrorProps> = ({ title, message }) => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-white mb-4">{title}</h1>
        <p className="text-gray-400 mb-6">{message}</p>
        <Button 
          className="bg-teal-500 hover:bg-teal-600 text-white"
          onClick={() => window.open('https://app.crowdconscious.app', '_blank')}
        >
          Visit Crowd Conscious
        </Button>
      </div>
    </div>
  );
};

export default SharedContentError;
