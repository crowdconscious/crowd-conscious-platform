
import React from 'react';
import { Button } from '@/components/ui/button';
import { Mail, Loader2 } from 'lucide-react';
import { useMonthlyEmail } from '@/hooks/useMonthlyEmail';

const TestEmailButton = () => {
  const { sendMonthlyEmail, isSending } = useMonthlyEmail();

  const handleSendEmail = () => {
    // Send email for previous month
    const now = new Date();
    const lastMonth = now.getMonth() === 0 ? 12 : now.getMonth();
    const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    
    sendMonthlyEmail(lastMonth, year);
  };

  return (
    <Button
      onClick={handleSendEmail}
      disabled={isSending}
      variant="outline"
      size="sm"
      className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
    >
      {isSending ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Mail className="w-4 h-4 mr-2" />
      )}
      {isSending ? 'Sending...' : 'Send Monthly Summary'}
    </Button>
  );
};

export default TestEmailButton;
