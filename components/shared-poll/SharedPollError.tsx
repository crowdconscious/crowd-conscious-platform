
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

interface SharedPollErrorProps {
  error: string;
  token?: string;
}

const SharedPollError: React.FC<SharedPollErrorProps> = ({ error, token }) => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <Card className="bg-gray-900 border-gray-700 max-w-md w-full">
        <CardContent className="p-6 text-center">
          <h2 className="text-xl font-bold text-white mb-4">Poll Not Found</h2>
          <p className="text-gray-400 mb-6">{error || 'This poll link is invalid or has expired.'}</p>
          {token && (
            <p className="text-gray-500 text-sm mb-6">
              Link token: {token}
            </p>
          )}
          <Link to="/landing">
            <Button className="bg-teal-500 hover:bg-teal-600">
              <ExternalLink className="w-4 h-4 mr-2" />
              Visit Conscious Platform
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default SharedPollError;
