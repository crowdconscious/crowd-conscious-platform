
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings, MapPin, Mail } from 'lucide-react';

interface OrganizationHeaderProps {
  organization: {
    name: string;
    address?: string;
    email?: string;
    status: string;
  };
  currentTier: string;
  acceptedMembersCount: number;
  memberLimit: number;
}

const OrganizationHeader: React.FC<OrganizationHeaderProps> = ({
  organization,
  currentTier,
  acceptedMembersCount,
  memberLimit
}) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'declined':
        return <Badge className="bg-red-100 text-red-800">Declined</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center">
          <Settings className="w-5 h-5 mr-2 text-teal-400" />
          Organization Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-white font-medium">Organization Details</h4>
            <div className="text-gray-300 space-y-1">
              <p className="flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                {organization.name}
              </p>
              {organization.address && (
                <p className="text-sm text-gray-400">{organization.address}</p>
              )}
              <p className="flex items-center text-sm">
                <Mail className="w-4 h-4 mr-2" />
                {organization.email}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="text-white font-medium">Status & Tier</h4>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-gray-400 text-sm">Status:</span>
                {getStatusBadge(organization.status)}
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-400 text-sm">Tier:</span>
                <Badge className="bg-purple-100 text-purple-800 capitalize">
                  {currentTier}
                </Badge>
              </div>
              <p className="text-sm text-gray-400">
                Members: {acceptedMembersCount} / {memberLimit}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrganizationHeader;
