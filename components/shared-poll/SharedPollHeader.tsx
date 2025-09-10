
import React from 'react';
import { Link } from 'react-router-dom';

const SharedPollHeader = () => {
  return (
    <div className="mb-6 text-center">
      <Link to="/landing" className="inline-flex items-center text-teal-400 hover:text-teal-300 transition-colors mb-4">
        <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center shadow-lg border border-gray-700 overflow-hidden mr-2">
          <img 
            src="/lovable-uploads/5cb9cf0a-38e3-4a79-a35d-e01a23a66bac.png" 
            alt="Conscious Logo" 
            className="w-5 h-5 object-contain" 
          />
        </div>
        Conscious Community Poll
      </Link>
    </div>
  );
};

export default SharedPollHeader;
