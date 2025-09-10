const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testDatabaseConnection() {
  console.log('🔍 Testing Supabase Database Connection...\n');

  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing environment variables:');
    console.error('   NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
    console.error('   NEXT_PUBLIC_SUPABASE_ANON_KEY:', supabaseKey ? '✅ Set' : '❌ Missing');
    console.error('\nPlease check your .env.local file');
    process.exit(1);
  }

  console.log('✅ Environment variables found');
  console.log('   Supabase URL:', supabaseUrl);
  console.log('   Anon Key:', supabaseKey.substring(0, 20) + '...\n');

  // Create Supabase client
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // Test basic connection
    console.log('📡 Testing basic connection...');
    const { data, error } = await supabase.from('users').select('count').limit(1);
    
    if (error) {
      console.error('❌ Connection failed:', error.message);
      
      if (error.message.includes('relation "public.users" does not exist')) {
        console.error('\n💡 The database schema has not been set up yet.');
        console.error('   Please run the migration in supabase/migrations/20241201000000_create_admin_schema.sql');
        console.error('   See scripts/setup-database.md for instructions');
      }
      
      process.exit(1);
    }

    console.log('✅ Basic connection successful\n');

    // Test admin stats query
    console.log('📊 Testing admin stats query...');
    const { data: statsData, error: statsError } = await supabase.rpc('get_admin_stats').select();
    
    if (statsError && !statsError.message.includes('function get_admin_stats() does not exist')) {
      console.error('❌ Stats query failed:', statsError.message);
    } else if (statsError) {
      console.log('⚠️  Admin functions not set up yet (this is normal for initial setup)');
    } else {
      console.log('✅ Admin stats query successful');
    }

    // Test table access
    console.log('\n🗄️  Testing table access...');
    const tables = ['users', 'businesses', 'communities', 'flagged_content'];
    
    for (const table of tables) {
      try {
        const { data, error } = await supabase.from(table).select('id').limit(1);
        if (error) {
          console.log(`❌ ${table}: ${error.message}`);
        } else {
          console.log(`✅ ${table}: Accessible`);
        }
      } catch (err) {
        console.log(`❌ ${table}: ${err.message}`);
      }
    }

    console.log('\n🎉 Database connection test completed!');
    console.log('\n📋 Next steps:');
    console.log('1. If tables are missing, run the database migration');
    console.log('2. Create an admin user account');
    console.log('3. Visit /admin to access the dashboard');
    console.log('\nSee scripts/setup-database.md for detailed instructions');

  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    process.exit(1);
  }
}

testDatabaseConnection();
