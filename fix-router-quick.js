#!/usr/bin/env node

/**
 * Quick Router Fix Script
 * Replaces react-router-dom imports and navigate calls with Next.js equivalents
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔧 Fixing react-router-dom imports and navigate calls...\n');

// Find all .tsx and .ts files that contain react-router-dom
const files = execSync('grep -r "react-router-dom" --include="*.tsx" --include="*.ts" . | cut -d: -f1 | sort -u', { 
  encoding: 'utf-8', 
  cwd: __dirname 
}).trim().split('\n').filter(Boolean);

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  
  let content = fs.readFileSync(file, 'utf-8');
  let changed = false;
  
  // Replace react-router-dom import
  if (content.includes('react-router-dom')) {
    content = content.replace(
      /import\s*{\s*useNavigate\s*}\s*from\s*['"]react-router-dom['"];?/g,
      "import { useRouter } from 'next/navigation';"
    );
    changed = true;
    console.log(`📝 Fixed import in: ${file}`);
  }
  
  // Replace useNavigate() calls
  if (content.includes('useNavigate()')) {
    content = content.replace(/const\s+navigate\s*=\s*useNavigate\(\);?/g, 'const router = useRouter();');
    changed = true;
    console.log(`🔄 Fixed useNavigate call in: ${file}`);
  }
  
  // Replace navigate() calls with router.push()
  const navigateRegex = /navigate\(['"`]([^'"`]+)['"`]\)/g;
  if (navigateRegex.test(content)) {
    content = content.replace(navigateRegex, "router.push('$1')");
    changed = true;
    console.log(`🔗 Fixed navigate calls in: ${file}`);
  }
  
  if (changed) {
    fs.writeFileSync(file, content);
  }
});

console.log('\n🎉 Router fixes completed!');
console.log('You can now run "npm run build" to test the build.');
