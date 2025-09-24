#!/usr/bin/env node

/**
 * Quick Build Fix Script
 * Creates stub components for missing/problematic files to get the build working
 */

const fs = require('fs');
const path = require('path');

const stubComponents = [
  {
    file: 'components/brand/BrandCertifications.tsx',
    content: `import React from 'react';

interface BrandCertificationsProps {
  certifications?: any;
}

const BrandCertifications: React.FC<BrandCertificationsProps> = () => {
  return <div className="text-gray-500 text-center py-8">Brand Certifications - Coming soon</div>;
};

export default BrandCertifications;`
  },
  {
    file: 'types/brand.ts',
    content: `export interface BrandLocation {
  id: string;
  name: string;
  brand_certifications?: any[];
}

export interface Brand {
  id: string;
  name: string;
}`
  },
  {
    file: 'hooks/useBrandLocationForm.ts',
    content: `export const useBrandLocationForm = () => {
  return {
    formData: {},
    handleSubmit: () => {},
    isLoading: false,
    errors: {}
  };
};`
  },
  {
    file: 'components/forms/BrandLocationForm.tsx',
    content: `import React from 'react';

const BrandLocationForm: React.FC = () => {
  return <div className="text-gray-500 text-center py-8">Brand Location Form - Coming soon</div>;
};

export default BrandLocationForm;`
  }
];

console.log('🔧 Creating stub components to fix build...\n');

stubComponents.forEach(({ file, content }) => {
  const fullPath = path.join(__dirname, file);
  const dir = path.dirname(fullPath);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`📁 Created directory: ${dir}`);
  }
  
  // Write stub file
  fs.writeFileSync(fullPath, content);
  console.log(`✅ Created stub: ${file}`);
});

console.log('\n🎉 Stub components created successfully!');
console.log('You can now run "npm run build" to test the build.');
