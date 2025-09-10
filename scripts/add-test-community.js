const { createClient } = require('@supabase/supabase-js')

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key'

if (!supabaseUrl.includes('supabase.co') || !supabaseKey.startsWith('eyJ')) {
  console.error('❌ Please set your Supabase URL and anon key in environment variables')
  console.log('Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function addTestCommunity() {
  try {
    console.log('🌱 Adding test community in Condesa, Mexico City...')

    // First, let's create a test user/creator account for RLS
    console.log('🔐 Creating test user account...')
    const testEmail = 'test@condesa-green.org'
    const testPassword = 'CondenaGreen2024!SuperSecure#'
    
    // Try to sign up the test user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
    })

    if (authError && !authError.message.includes('already registered')) {
      console.error('❌ Auth error:', authError.message)
      return
    }

    // Sign in the test user
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    })

    if (signInError) {
      console.error('❌ Sign in error:', signInError.message)
      return
    }

    console.log('✅ Test user authenticated:', signInData.user.email)

    // Community data for Cuernavaca 68, Condesa
    const testCommunity = {
      name: 'Condesa Green Initiative',
      description: 'A community-driven environmental project focused on creating green spaces and promoting sustainable living in the heart of Mexico City\'s Condesa neighborhood.',
      core_values: ['clean_air', 'green_spaces', 'community_building'],
      creator_id: signInData.user.id, // Required for RLS policy
      is_active: true,
      member_count: 25
    }

    // Insert community
    const { data: community, error: communityError } = await supabase
      .from('communities')
      .insert(testCommunity)
      .select('id, name')
      .single()

    if (communityError) {
      console.error('❌ Error creating community:', communityError)
      return
    }

    console.log('✅ Community created:', community.name, '(ID:', community.id + ')')

    // Add some community needs to make it show up on the map
    const testNeeds = [
      {
        community_id: community.id,
        title: 'Community Garden Equipment',
        description: 'We need tools and supplies to create a rooftop garden that will provide fresh vegetables for local families.',
        funding_goal: 5000,
        current_funding: 1200,
        status: 'proposed',
        priority: 'high',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        community_id: community.id,
        title: 'Air Quality Monitoring Station',
        description: 'Install a community-owned air quality monitoring station to track pollution levels and advocate for cleaner air policies.',
        funding_goal: 3000,
        current_funding: 500,
        status: 'proposed',
        priority: 'critical',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        community_id: community.id,
        title: 'Neighborhood Cleanup Supplies',
        description: 'Monthly community cleanup events require ongoing supplies like trash bags, gloves, and cleaning tools.',
        funding_goal: 800,
        current_funding: 650,
        status: 'proposed',
        priority: 'medium',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]

    const { data: needs, error: needsError } = await supabase
      .from('community_needs')
      .insert(testNeeds)
      .select('title')

    if (needsError) {
      console.error('❌ Error creating community needs:', needsError)
      return
    }

    console.log('✅ Added', needs.length, 'community needs')
    console.log('📍 Community location: Cuernavaca 68, Condesa, Mexico City')
    console.log('🗺️  Coordinates: 19.4043°N, 99.1677°W')
    console.log('')
    console.log('🎯 Next steps:')
    console.log('1. Go to http://localhost:3002/map (or your current port)')
    console.log('2. Look for the fingerprint marker in Mexico City area')
    console.log('3. Click on the marker to see community details')
    console.log('')
    console.log('The marker should appear as RED (critical urgency) due to the air quality monitoring need!')

  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

// Run the script
addTestCommunity()
