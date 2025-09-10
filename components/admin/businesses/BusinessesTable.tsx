
import React from 'react';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import BrandTableRow from './BrandTableRow';
import { useIsMobile } from '@/hooks/use-mobile';

const BrandesTable = ({ brandes, updateStatusMutation, deleteBrandMutation }: { brandes: any[], updateStatusMutation: any, deleteBrandMutation: any }) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    // Mobile: Card-based layout
    return (
      <div className="space-y-3">
        {brandes.map((brand) => (
          <Card key={brand.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium text-white truncate">{brand.name}</h3>
                    <p className="text-xs text-gray-400 truncate">{brand.owner_email}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    brand.status === 'approved' ? 'bg-green-900 text-green-300' :
                    brand.status === 'pending' ? 'bg-yellow-900 text-yellow-300' :
                    'bg-red-900 text-red-300'
                  }`}>
                    {brand.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{brand.category}</span>
                  <span>⭐ {brand.rating || 'N/A'}</span>
                </div>
                <BrandTableRow 
                  brand={brand}
                  updateStatusMutation={updateStatusMutation}
                  deleteBrandMutation={deleteBrandMutation}
                  isMobile={true}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Desktop: Table layout
  return (
    <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="border-gray-700">
            <TableHead className="text-gray-300">Brand Name</TableHead>
            <TableHead className="text-gray-300">Owner</TableHead>
            <TableHead className="text-gray-300">Category</TableHead>
            <TableHead className="text-gray-300">Status</TableHead>
            <TableHead className="text-gray-300">Rating</TableHead>
            <TableHead className="text-gray-300">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {brandes.map((brand) => (
            <BrandTableRow 
              key={brand.id} 
              brand={brand}
              updateStatusMutation={updateStatusMutation}
              deleteBrandMutation={deleteBrandMutation}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default BrandesTable;
