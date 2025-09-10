#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Components that moved to shared/
const movedToShared = [
  'AuthButton', 'AuthGate', 'Comments', 'CurrencyDisplay', 'ErrorBoundary', 'ExternalLink', 
  'ExternalLinkInput', 'FeatureCard', 'Feedback', 'FlyerUpload', 'Footer', 'GoogleMapView', 
  'Header', 'InputWithCopy', 'LanguageSwitcher', 'Logo', 'MapViewSkeleton', 'NavigationHeader', 
  'NewProfile', 'PollCard', 'ProfileDropdown', 'SetupBrandProfile', 'Sidebar', 'SocialShareButton', 
  'sponsorship-payment', 'TestEmailButton', 'theme-provider', 'UserEventsPanel', 'UserTypeSwitcher',
  'client-providers'
];

// Components that moved to forms/
const movedToForms = [
  'event-form'
];

// Components that moved to community/
const movedToCommunity = [
  'ChallengesList', 'CreateChallenge', 'CreateEvent', 'CreatePoll', 'EditEvent', 'Community',
  'CommunityDeletionRequest', 'ContentWithExternalLink'
];

// Components that moved to brand/
const movedToBrand = [
  'AddBrandLocation', 'AddBrandModal', 'BrandDetailsPanel', 'BrandFilters'
];

function updateImports(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let updated = false;
    
    // Fix imports for components moved to shared/
    movedToShared.forEach(component => {
      const oldImport = new RegExp(`from ['"]@/components/${component}['"]`, 'g');
      const newImport = `from '@/components/shared/${component}'`;
      if (content.match(oldImport)) {
        content = content.replace(oldImport, newImport);
        updated = true;
      }
    });
    
    // Fix imports for components moved to forms/
    movedToForms.forEach(component => {
      const oldImport = new RegExp(`from ['"]@/components/${component}['"]`, 'g');
      const newImport = `from '@/components/forms/${component}'`;
      if (content.match(oldImport)) {
        content = content.replace(oldImport, newImport);
        updated = true;
      }
    });
    
    // Fix imports for components moved to community/
    movedToCommunity.forEach(component => {
      const oldImport = new RegExp(`from ['"]@/components/${component}['"]`, 'g');
      const newImport = `from '@/components/community/${component}'`;
      if (content.match(oldImport)) {
        content = content.replace(oldImport, newImport);
        updated = true;
      }
    });
    
    // Fix imports for components moved to brand/
    movedToBrand.forEach(component => {
      const oldImport = new RegExp(`from ['"]@/components/${component}['"]`, 'g');
      const newImport = `from '@/components/brand/${component}'`;
      if (content.match(oldImport)) {
        content = content.replace(oldImport, newImport);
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

console.log('🔧 Fixing imports after cleanup...');
processDirectory('./app');
processDirectory('./components');
console.log('✨ Import fixing complete!');
