
import React from 'react';

const PollExpiredBanner = () => {
  return (
    <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 mb-6">
      <p className="text-red-400">This poll has expired and is no longer accepting responses.</p>
    </div>
  );
};

export default PollExpiredBanner;
