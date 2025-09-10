import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY // Use anon key for now

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugRealtimeIssue() {
  console.log('🔍 Debugging Real-Time Dashboard Issue...\n')

  try {
    // 1. Find all users to see actual user IDs
    console.log('1️⃣ Getting all users...')
    const { data: allProfiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, full_name, user_type, created_at')
      .order('created_at', { ascending: false })
      .limit(10)

    console.log('Recent users:', { count: allProfiles?.length, allProfiles, profilesError })

    // 2. Find all community memberships to see if joins are working
    console.log('\n2️⃣ Getting all community memberships...')
    const { data: allMemberships, error: membershipsError } = await supabase
      .from('community_members')
      .select(`
        user_id,
        community_id,
        role,
        joined_at,
        profiles (full_name),
        communities (name)
      `)
      .order('joined_at', { ascending: false })
      .limit(10)

    console.log('Recent memberships:', { count: allMemberships?.length, allMemberships, membershipsError })

    // 3. Check recent community joins from API logs
    console.log('\n3️⃣ Cross-checking specific user...')
    
    // Look for Francisco Blockstrand specifically
    const { data: franciscoProfile, error: franciscoError } = await supabase
      .from('profiles')
      .select('*')
      .ilike('full_name', '%francisco%')

    console.log('Francisco profile search:', { franciscoProfile, franciscoError })

    if (franciscoProfile && franciscoProfile.length > 0) {
      const userId = franciscoProfile[0].id
      console.log('\n4️⃣ Checking Francisco\'s memberships with ID:', userId)
      
      const { data: userMemberships, error: userMembershipError } = await supabase
        .from('community_members')
        .select(`
          community_id,
          role,
          joined_at,
          communities (name, member_count)
        `)
        .eq('user_id', userId)

      console.log('Francisco\'s memberships:', { 
        count: userMemberships?.length, 
        userMemberships, 
        userMembershipError 
      })

      // Check if there are any failed insertions
      console.log('\n5️⃣ Testing a community join simulation...')
      
      // Get a community to test with
      const { data: testCommunity } = await supabase
        .from('communities')
        .select('id, name')
        .limit(1)
        .single()

      if (testCommunity) {
        console.log('Test community:', testCommunity)
        
        // Check if user is already a member
        const { data: existingMembership } = await supabase
          .from('community_members')
          .select('*')
          .eq('user_id', userId)
          .eq('community_id', testCommunity.id)
          .single()

        console.log('Existing membership check:', existingMembership)

        if (!existingMembership) {
          console.log('Attempting test join...')
          const { data: joinResult, error: joinError } = await supabase
            .from('community_members')
            .insert({
              community_id: testCommunity.id,
              user_id: userId,
              role: 'member',
              voting_power: 1,
              contributions_count: 0,
              joined_at: new Date().toISOString()
            })
            .select()

          console.log('Join test result:', { joinResult, joinError })
        } else {
          console.log('User already member of test community')
        }
      }
    }

    // 6. Check Supabase real-time configuration
    console.log('\n6️⃣ Testing real-time subscription setup...')
    const testChannel = supabase.channel('debug-test')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'community_members' },
        (payload) => {
          console.log('📡 Real-time event detected:', payload.eventType, payload.table)
        }
      )

    const subscriptionResult = await testChannel.subscribe()
    console.log('Real-time subscription result:', subscriptionResult)

    setTimeout(() => {
      supabase.removeChannel(testChannel)
      console.log('\n✅ Debug analysis complete!')
      process.exit(0)
    }, 3000)

  } catch (error) {
    console.error('❌ Debug failed:', error)
    process.exit(1)
  }
}

debugRealtimeIssue()
