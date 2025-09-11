#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Additional components that were moved or removed during cleanup
const additionalFixes = [
  // Removed components that need to be commented out or replaced
  ['@/components/ColorShowcase', '// @/components/ColorShowcase // REMOVED during cleanup'],
  ['@/components/communities/CreateCommunityForm', '@/components/community/communities/CreateCommunityForm'],
  ['@/components/communities/JoinCommunityButton', '@/components/community/communities/JoinCommunityButton'], 
  ['@/components/debug/ProfileDebug', '@/components/shared/debug/ProfileDebug'],
  ['@/components/debug/TestProfileCreation', '@/components/shared/debug/TestProfileCreation'],
  ['@/components/sponsorships/SponsorshipsClient', '@/components/shared/sponsorships/SponsorshipsClient']
];

function updateImports(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let updated = false;
    
    additionalFixes.forEach(([oldImport, newImport]) => {
      if (content.includes(oldImport)) {
        content = content.replace(new RegExp(oldImport.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newImport);
        updated = true;
      }
    });
    
    if (updated) {
      fs.writeFileSync(filePath, content);
      console.log(`✅ Updated imports in: ${filePath}`);
    }
    
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
  }
}

// Process all files
function processDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);
  
  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
      processDirectory(filePath);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      updateImports(filePath);
    }
  });
}

console.log('🔧 Fixing remaining imports after cleanup...');
processDirectory('./app');
processDirectory('./components');
console.log('✨ Import fixing complete!');
