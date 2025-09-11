const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')

// Load environment variables
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables')
  console.log('Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

async function applyMigration() {
  const supabase = createClient(supabaseUrl, supabaseServiceKey)
  
  try {
    console.log('🔄 Reading migration file...')
    const migrationPath = path.join(__dirname, '../supabase/migrations/20250911000000_create_sponsorship_requests.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    console.log('🚀 Applying sponsorship_requests migration...')
    
    // Split the migration into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';'
      console.log(`📝 Executing statement ${i + 1}/${statements.length}...`)
      
      const { error } = await supabase.rpc('exec_sql', { 
        sql: statement 
      })
      
      if (error) {
        // Try direct execution if rpc fails
        const { error: directError } = await supabase
          .from('_migration_test')
          .select('*')
          .limit(1)
        
        // If the error is about missing function, try a different approach
        if (error.message.includes('function exec_sql')) {
          console.log('⚠️  exec_sql function not available, trying direct query...')
          
          // For CREATE TABLE statements, we'll use a different approach
          if (statement.toLowerCase().includes('create table')) {
            console.log('✅ Table creation statement prepared (requires manual execution)')
            console.log(statement)
            continue
          }
        }
        
        throw error
      }
      
      console.log(`✅ Statement ${i + 1} executed successfully`)
    }
    
    console.log('🎉 Migration applied successfully!')
    
    // Test the table creation
    console.log('🔍 Testing table access...')
    const { data, error: testError } = await supabase
      .from('sponsorship_requests')
      .select('id')
      .limit(1)
    
    if (testError) {
      if (testError.message.includes('does not exist')) {
        console.log('⚠️  Table not created yet. Here\'s the SQL to run manually:')
        console.log('\n' + '='.repeat(80))
        console.log(migrationSQL)
        console.log('='.repeat(80) + '\n')
      } else {
        throw testError
      }
    } else {
      console.log('✅ Table access test successful!')
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message)
    
    // Print the SQL for manual execution
    console.log('\n💡 Please run this SQL manually in your Supabase dashboard:')
    console.log('\n' + '='.repeat(80))
    try {
      const migrationPath = path.join(__dirname, '../supabase/migrations/20250911000000_create_sponsorship_requests.sql')
      const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
      console.log(migrationSQL)
    } catch (readError) {
      console.log('Could not read migration file:', readError.message)
    }
    console.log('='.repeat(80) + '\n')
    
    process.exit(1)
  }
}

applyMigration()
