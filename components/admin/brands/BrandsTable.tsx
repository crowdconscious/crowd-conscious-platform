import React from 'react';

interface BrandsTableProps {
  [key: string]: any;
}

const BrandsTable: React.FC<BrandsTableProps> = (props) => {
  return (
    <div className="text-gray-500 text-center py-8 border rounded-lg">
      <h3 className="text-lg font-medium mb-2">Brands Management</h3>
      <p>Brands table - Coming soon</p>
    </div>
  );
};

export default BrandsTable;
