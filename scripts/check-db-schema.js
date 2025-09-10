const { createClient } = require('@supabase/supabase-js')

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkSchema() {
  try {
    console.log('🔍 Checking database schema...')
    
    // Test communities table
    console.log('\n📋 Testing communities table...')
    const { data: communities, error: commError } = await supabase
      .from('communities')
      .select('*')
      .limit(1)

    if (commError) {
      console.error('❌ Communities table error:', commError.message)
    } else {
      console.log('✅ Communities table accessible')
      if (communities && communities.length > 0) {
        console.log('📝 Sample community structure:', Object.keys(communities[0]))
      } else {
        console.log('📝 No communities found, but table exists')
      }
    }

    // Test community_needs table
    console.log('\n📋 Testing community_needs table...')
    const { data: needs, error: needsError } = await supabase
      .from('community_needs')
      .select('*')
      .limit(1)

    if (needsError) {
      console.error('❌ Community_needs table error:', needsError.message)
    } else {
      console.log('✅ Community_needs table accessible')
      if (needs && needs.length > 0) {
        console.log('📝 Sample need structure:', Object.keys(needs[0]))
      } else {
        console.log('📝 No needs found, but table exists')
      }
    }

    // Test profiles table
    console.log('\n📋 Testing profiles table...')
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)

    if (profilesError) {
      console.error('❌ Profiles table error:', profilesError.message)
    } else {
      console.log('✅ Profiles table accessible')
      if (profiles && profiles.length > 0) {
        console.log('📝 Sample profile structure:', Object.keys(profiles[0]))
      } else {
        console.log('📝 No profiles found, but table exists')
      }
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

checkSchema()


