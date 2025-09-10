
import React from 'react';
import { TableCell, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, Trash2 } from 'lucide-react';

const BusinessTableRow = ({ business, updateStatusMutation, deleteBusinessMutation, isMobile = false }: { 
  business: any, 
  updateStatusMutation: any, 
  deleteBusinessMutation: any,
  isMobile?: boolean 
}) => {
  const handleStatusUpdate = (status: string) => {
    updateStatusMutation.mutate({ id: business.id, status });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this business?')) {
      deleteBusinessMutation.mutate(business.id);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      approved: 'bg-green-600',
      pending: 'bg-yellow-600',
      rejected: 'bg-red-600'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-600';
  };

  if (isMobile) {
    // Mobile: Compact action buttons
    return (
      <div className="flex items-center justify-between pt-2 border-t border-gray-600">
        <div className="flex space-x-1">
          {business.status !== 'approved' && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate('approved')}
              className="bg-green-600 hover:bg-green-700 text-white h-8 px-2 text-xs touch-manipulation"
            >
              <Check size={12} />
            </Button>
          )}
          {business.status !== 'rejected' && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate('rejected')}
              className="bg-red-600 hover:bg-red-700 text-white h-8 px-2 text-xs touch-manipulation"
            >
              <X size={12} />
            </Button>
          )}
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={handleDelete}
          className="border-gray-600 text-gray-300 hover:text-white hover:border-red-500 h-8 px-2 text-xs touch-manipulation"
        >
          <Trash2 size={12} />
        </Button>
      </div>
    );
  }

  // Desktop: Full table row
  return (
    <TableRow className="border-gray-700">
      <TableCell className="text-gray-300 font-medium">{business.name}</TableCell>
      <TableCell className="text-gray-300">{business.owner_email}</TableCell>
      <TableCell className="text-gray-300">{business.category}</TableCell>
      <TableCell>
        <Badge className={`${getStatusBadge(business.status)} text-white`}>
          {business.status}
        </Badge>
      </TableCell>
      <TableCell className="text-gray-300">{business.rating || 'N/A'}</TableCell>
      <TableCell>
        <div className="flex space-x-2">
          {business.status !== 'approved' && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate('approved')}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Check size={16} />
            </Button>
          )}
          {business.status !== 'rejected' && (
            <Button
              size="sm"
              onClick={() => handleStatusUpdate('rejected')}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <X size={16} />
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={handleDelete}
            className="border-gray-600 text-gray-300 hover:text-white hover:border-red-500"
          >
            <Trash2 size={16} />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default BusinessTableRow;
