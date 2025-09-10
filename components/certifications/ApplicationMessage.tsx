
import React from 'react';
import { Textarea } from '@/components/ui/textarea';

interface ApplicationMessageProps {
  message: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

const ApplicationMessage: React.FC<ApplicationMessageProps> = ({ message, onChange }) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        Application Message (Optional)
      </label>
      <Textarea
        value={message}
        onChange={onChange}
        placeholder="Tell us why your business deserves this certification..."
        rows={4}
        maxLength={500}
      />
      <div className="text-xs text-gray-500">
        {message.length}/500 characters
      </div>
    </div>
  );
};

export default ApplicationMessage;
