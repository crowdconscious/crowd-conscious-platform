#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Common business -> brand replacements
const replacements = [
  // Component imports
  ['AddBusinessModal', 'AddBrandModal'],
  ['AddBusinessLocation', 'AddBrandLocation'],
  ['BusinessDetailsPanel', 'BrandDetailsPanel'],
  ['BusinessFilters', 'BrandFilters'],
  ['SetupBusinessProfile', 'SetupBrandProfile'],
  ['BusinessLocationForm', 'BrandLocationForm'],
  ['BusinessLogoUpload', 'BrandLogoUpload'],
  ['BusinessProfileForm', 'BrandProfileForm'],
  
  // Folder paths
  ['components/business/', 'components/brand/'],
  ['components/business-admin/', 'components/brand-admin/'],
  
  // Props and variables (be more careful with these)
  ['businessId', 'brandId'],
  ['businessData', 'brandData'],
  ['business_id', 'brand_id'],
  
  // User-facing text (most important for UX)
  ['Business', 'Brand'],
  ['business', 'brand'],
  ['businesses', 'brands'],
  ['Businesses', 'Brands'],
];

function replaceInFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    replacements.forEach(([oldStr, newStr]) => {
      if (content.includes(oldStr)) {
        content = content.replaceAll(oldStr, newStr);
        modified = true;
      }
    });
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✅ Updated: ${filePath}`);
    }
  } catch (error) {
    console.log(`❌ Error updating ${filePath}:`, error.message);
  }
}

function processDirectory(dirPath) {
  const items = fs.readdirSync(dirPath);
  
  items.forEach(item => {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      // Skip node_modules, .git, .next
      if (!['node_modules', '.git', '.next', 'supabase'].includes(item)) {
        processDirectory(fullPath);
      }
    } else if (stat.isFile()) {
      // Only process code files
      if (fullPath.match(/\.(tsx?|jsx?|ts|js)$/)) {
        replaceInFile(fullPath);
      }
    }
  });
}

console.log('🚀 Starting business -> brand rename...');
processDirectory('./components');
processDirectory('./app');
processDirectory('./hooks');
processDirectory('./lib');
console.log('✨ Rename complete!');
