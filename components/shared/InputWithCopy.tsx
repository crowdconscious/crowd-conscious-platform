
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Check, Copy } from 'lucide-react';

interface InputWithCopyProps {
  value: string;
  className?: string;
}

export const InputWithCopy: React.FC<InputWithCopyProps> = ({ value, className }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  return (
    <div className={`flex w-full max-w-sm items-center space-x-2 ${className}`}>
      <Input
        type="text"
        value={value}
        readOnly
        onClick={(e) => (e.target as HTMLInputElement).select()}
      />
      <Button
        size="icon"
        variant="outline"
        onClick={handleCopy}
        title={copied ? "Copied!" : "Copy to clipboard"}
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-500" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
};
