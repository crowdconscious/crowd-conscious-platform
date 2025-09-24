import React from 'react';

interface OrganizationPollsProps {
  brandId?: any;
  brandName?: any;
  canCreatePolls?: boolean;
  [key: string]: any;
}

const OrganizationPolls: React.FC<OrganizationPollsProps> = () => {
  return <div className="text-gray-500 text-center py-8">Organization Polls - Coming soon</div>;
};

export default OrganizationPolls;
