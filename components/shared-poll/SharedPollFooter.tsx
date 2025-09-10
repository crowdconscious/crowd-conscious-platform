
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';

const SharedPollFooter = () => {
  return (
    <div className="mt-8 text-center">
      <Link to="/landing">
        <Button variant="outline" className="bg-transparent border-gray-600 text-gray-400 hover:text-white hover:border-teal-400">
          <ExternalLink className="w-4 h-4 mr-2" />
          Join Conscious Platform
        </Button>
      </Link>
    </div>
  );
};

export default SharedPollFooter;
