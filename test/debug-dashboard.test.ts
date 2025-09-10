import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables')
  console.log('NEXT_PUBLIC_SUPABASE_URL:', !!supabaseUrl)
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  console.log('SUPABASE_SERVICE_ROLE_KEY:', !!process.env.SUPABASE_SERVICE_ROLE_KEY)
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugDashboard() {
  console.log('🔍 Debug Dashboard Data Loading...\n')

  try {
    // Test user ID from logs
    const testUserId = 'd670eb68-c670-4e19-9f5d-8a5c2d35a358' // Francisco Blockstrand from logs

    console.log('👤 Testing with User ID:', testUserId)

    // 1. Check if user exists
    console.log('\n1️⃣ Checking user profile...')
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', testUserId)
      .single()

    console.log('Profile result:', { profile, profileError })

    // 2. Check community memberships
    console.log('\n2️⃣ Checking community memberships...')
    const { data: memberships, error: membershipError } = await supabase
      .from('community_members')
      .select(`
        community_id,
        role,
        joined_at,
        communities (
          name,
          member_count,
          core_values,
          created_at
        )
      `)
      .eq('user_id', testUserId)
      .order('joined_at', { ascending: false })

    console.log('Memberships result:', { 
      count: memberships?.length || 0, 
      memberships, 
      membershipError 
    })

    // 3. Check community needs created
    console.log('\n3️⃣ Checking community needs created...')
    const { data: needsCreated, error: needsError } = await supabase
      .from('community_needs')
      .select('id, title, status, created_at')
      .eq('created_by', testUserId)

    console.log('Needs created:', { 
      count: needsCreated?.length || 0, 
      needsCreated, 
      needsError 
    })

    // 4. Calculate what the dashboard should show
    console.log('\n📊 Dashboard Calculations:')
    const communityCount = memberships?.length || 0
    let impactPoints = 0
    
    if (memberships && memberships.length > 0) {
      // Base points for community membership
      impactPoints += communityCount * 50

      // Role bonuses
      memberships.forEach((membership: any) => {
        switch (membership.role) {
          case 'founder':
            impactPoints += 100
            break
          case 'admin':
            impactPoints += 50
            break
          case 'moderator':
            impactPoints += 25
            break
        }
      })
    }

    // Community needs created
    if (needsCreated) {
      impactPoints += needsCreated.length * 75
    }

    // Estimated actions participated
    const actionsParticipated = communityCount * 2
    impactPoints += actionsParticipated * 25

    console.log(`Communities Joined: ${communityCount}`)
    console.log(`Impact Points: ${impactPoints}`)
    console.log(`Actions Participated: ${actionsParticipated}`)
    console.log(`Needs Created: ${needsCreated?.length || 0}`)

    // 5. Test real-time subscription setup (just connection test)
    console.log('\n🔄 Testing real-time connection...')
    const channel = supabase.channel('test-connection')
    
    channel.on('presence', { event: 'sync' }, () => {
      console.log('✅ Real-time connection working')
    })

    await channel.subscribe()
    
    setTimeout(() => {
      supabase.removeChannel(channel)
      console.log('🔇 Test channel cleaned up')
      
      console.log('\n✅ Debug complete!')
      process.exit(0)
    }, 2000)

  } catch (error) {
    console.error('❌ Debug failed:', error)
    process.exit(1)
  }
}

debugDashboard()
