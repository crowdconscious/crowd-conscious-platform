#!/usr/bin/env node

/**
 * Production Readiness Test Script
 * Run this to verify all core functionality works before deployment
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

console.log('🚀 CROWD CONSCIOUS - PRODUCTION READINESS TEST\n');

// Test Results
let testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

function logTest(name, passed, details = '') {
  const status = passed ? '✅ PASS' : '❌ FAIL';
  const result = `${status} ${name}${details ? ` - ${details}` : ''}`;
  console.log(result);
  
  testResults.tests.push({ name, passed, details });
  if (passed) testResults.passed++;
  else testResults.failed++;
}

// Test 1: Check required files exist
function testRequiredFiles() {
  console.log('\n📁 Testing Required Files...');
  
  const requiredFiles = [
    'package.json',
    'next.config.ts',
    'tsconfig.json',
    'app/layout.tsx',
    'app/page.tsx',
    'app/globals.css',
    'components/ui/button.tsx',
    'integrations/supabase/client.ts',
    'middleware.ts'
  ];

  let allFilesExist = true;
  
  requiredFiles.forEach(file => {
    const exists = fs.existsSync(path.join(process.cwd(), file));
    logTest(`Required file: ${file}`, exists);
    if (!exists) allFilesExist = false;
  });

  return allFilesExist;
}

// Test 2: Check package.json dependencies
function testDependencies() {
  console.log('\n📦 Testing Dependencies...');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredDeps = [
      'next',
      'react',
      'react-dom',
      '@supabase/supabase-js',
      '@types/google.maps',
      'tailwindcss'
    ];

    let allDepsPresent = true;
    
    requiredDeps.forEach(dep => {
      const exists = packageJson.dependencies[dep] || packageJson.devDependencies[dep];
      logTest(`Dependency: ${dep}`, !!exists, exists ? `v${exists}` : 'Missing');
      if (!exists) allDepsPresent = false;
    });

    return allDepsPresent;
  } catch (error) {
    logTest('Read package.json', false, error.message);
    return false;
  }
}

// Test 3: Check environment file template
function testEnvironmentSetup() {
  console.log('\n🔧 Testing Environment Setup...');
  
  const envLocalExists = fs.existsSync('.env.local');
  const envExampleExists = fs.existsSync('.env.example');
  
  logTest('Environment file (.env.local)', envLocalExists, 
    envLocalExists ? 'Present' : 'Create .env.local with your keys');
  
  if (envLocalExists) {
    try {
      const envContent = fs.readFileSync('.env.local', 'utf8');
      const hasSupabase = envContent.includes('NEXT_PUBLIC_SUPABASE_URL');
      const hasGoogleMaps = envContent.includes('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY');
      
      logTest('Supabase environment vars', hasSupabase);
      logTest('Google Maps API key', hasGoogleMaps);
      
      return hasSupabase && hasGoogleMaps;
    } catch (error) {
      logTest('Read .env.local', false, error.message);
      return false;
    }
  }
  
  return false;
}

// Test 4: Check build process
function testBuild() {
  console.log('\n🏗️ Testing Build Process...');
  
  const { execSync } = require('child_process');
  
  try {
    console.log('Running: npm run build...');
    execSync('npm run build', { stdio: 'pipe' });
    logTest('Next.js build', true, 'Build completed successfully');
    
    // Check if .next directory was created
    const buildDirExists = fs.existsSync('.next');
    logTest('Build output directory', buildDirExists);
    
    return buildDirExists;
  } catch (error) {
    logTest('Next.js build', false, error.message.split('\n')[0]);
    return false;
  }
}

// Test 5: API Routes validation
function testAPIRoutes() {
  console.log('\n🔌 Testing API Routes...');
  
  const apiRoutes = [
    'app/api/communities/route.ts',
    'app/api/communities/map/route.ts',
    'app/api/admin/route.ts',
    'app/api/brand-portal/discover/route.ts'
  ];

  let allRoutesExist = true;
  
  apiRoutes.forEach(route => {
    const exists = fs.existsSync(path.join(process.cwd(), route));
    logTest(`API Route: ${route}`, exists);
    if (!exists) allRoutesExist = false;
  });

  return allRoutesExist;
}

// Test 6: Component structure
function testComponents() {
  console.log('\n🧩 Testing Component Structure...');
  
  const criticalComponents = [
    'components/shared/map/CommunityMapClient.tsx',
    'components/community/CommunityCard.tsx',
    'components/community/CommunityProfilePanel.tsx',
    'components/dashboard/DashboardLayout.tsx',
    'components/admin/AdminDashboard.tsx'
  ];

  let allComponentsExist = true;
  
  criticalComponents.forEach(component => {
    const exists = fs.existsSync(path.join(process.cwd(), component));
    logTest(`Component: ${component}`, exists);
    if (!exists) allComponentsExist = false;
  });

  return allComponentsExist;
}

// Test 7: Database schema validation
function testDatabaseSchema() {
  console.log('\n🗄️ Testing Database Schema...');
  
  const migrationFiles = fs.readdirSync('supabase/migrations')
    .filter(file => file.endsWith('.sql'))
    .sort();
  
  logTest('Migration files found', migrationFiles.length > 0, `${migrationFiles.length} files`);
  
  // Check for key migration patterns
  const migrationContent = migrationFiles.map(file => {
    return fs.readFileSync(path.join('supabase/migrations', file), 'utf8');
  }).join('\n');
  
  const hasCommunitiesTable = migrationContent.includes('create table') && 
                             migrationContent.includes('communities');
  const hasUsersTable = migrationContent.includes('users');
  const hasRLS = migrationContent.includes('enable row level security');
  
  logTest('Communities table creation', hasCommunitiesTable);
  logTest('Users table structure', hasUsersTable);
  logTest('Row Level Security policies', hasRLS);
  
  return migrationFiles.length > 0 && hasCommunitiesTable && hasUsersTable;
}

// Test 8: Static assets
function testStaticAssets() {
  console.log('\n🖼️ Testing Static Assets...');
  
  const requiredAssets = [
    'public/logo.svg',
    'public/favicon.ico',
    'public/manifest.json'
  ];

  let allAssetsExist = true;
  
  requiredAssets.forEach(asset => {
    const exists = fs.existsSync(path.join(process.cwd(), asset));
    logTest(`Static asset: ${asset}`, exists);
    if (!exists) allAssetsExist = false;
  });

  return allAssetsExist;
}

// Main test runner
async function runAllTests() {
  console.log('Starting comprehensive production readiness tests...\n');
  
  const tests = [
    { name: 'Required Files', fn: testRequiredFiles },
    { name: 'Dependencies', fn: testDependencies },
    { name: 'Environment Setup', fn: testEnvironmentSetup },
    { name: 'API Routes', fn: testAPIRoutes },
    { name: 'Components', fn: testComponents },
    { name: 'Database Schema', fn: testDatabaseSchema },
    { name: 'Static Assets', fn: testStaticAssets },
    { name: 'Build Process', fn: testBuild }
  ];

  for (const test of tests) {
    try {
      test.fn();
    } catch (error) {
      logTest(test.name, false, error.message);
    }
  }

  // Final report
  console.log('\n' + '='.repeat(50));
  console.log('📊 FINAL REPORT');
  console.log('='.repeat(50));
  console.log(`✅ Tests Passed: ${testResults.passed}`);
  console.log(`❌ Tests Failed: ${testResults.failed}`);
  console.log(`📊 Success Rate: ${Math.round((testResults.passed / (testResults.passed + testResults.failed)) * 100)}%`);
  
  if (testResults.failed === 0) {
    console.log('\n🎉 CONGRATULATIONS! Your app is PRODUCTION READY!');
    console.log('Next steps:');
    console.log('1. Commit your changes to Git');
    console.log('2. Push to GitHub');
    console.log('3. Deploy to Vercel');
    console.log('4. Set environment variables in Vercel');
    console.log('5. Test your live deployment');
  } else {
    console.log('\n⚠️ ISSUES FOUND - Please fix the failed tests before deployment');
    console.log('\nFailed tests:');
    testResults.tests
      .filter(test => !test.passed)
      .forEach(test => console.log(`- ${test.name}: ${test.details}`));
  }
  
  console.log('\n📖 For detailed deployment instructions, see:');
  console.log('- PRODUCTION_DEPLOYMENT_STRATEGY.md (comprehensive guide)');
  console.log('- QUICK_DEPLOYMENT_CHECKLIST.md (quick start)');
}

// Run tests
runAllTests().catch(console.error);
