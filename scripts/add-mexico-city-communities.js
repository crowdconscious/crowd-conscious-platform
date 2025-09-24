#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables')
  console.log('Need: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function addMexicoCityCommunities() {
  try {
    console.log('🏙️ Adding Mexico City communities for map testing...')

    // Check for existing communities
    const { data: existingCommunities } = await supabase
      .from('communities')
      .select('id, name')
      .eq('is_active', true)

    console.log(`📊 Found ${existingCommunities?.length || 0} existing communities`)

    // Create a test user if needed (for community creator)
    const testUser = {
      auth_user_id: '00000000-0000-0000-0000-000000000001',
      email: 'mexico.test@crowdconscious.com',
      user_type: 'individual',
      first_name: 'Maria',
      last_name: 'González',
      is_active: true,
      email_verified: true
    }

    const { data: createdUser, error: userError } = await supabase
      .from('users')
      .upsert(testUser, { onConflict: 'email' })
      .select('id')
      .single()

    if (userError && !userError.message.includes('duplicate')) {
      console.error('❌ Error creating test user:', userError)
      return
    }

    // Get the user ID
    const { data: userData } = await supabase
      .from('users')
      .select('id')
      .eq('email', testUser.email)
      .single()

    const creatorId = userData?.id

    if (!creatorId) {
      console.error('❌ Could not get creator ID')
      return
    }

    // Mexico City communities with proper location data
    const mexicoCommunities = [
      {
        name: 'Condesa Verde Collective',
        description: 'A vibrant community in Condesa focused on urban sustainability, green spaces, and clean air initiatives. We organize tree planting, air quality monitoring, and promote eco-friendly transportation.',
        creator_id: creatorId,
        core_values: ['clean_air', 'safe_cities', 'zero_waste'],
        membership_type: 'open',
        location_address: 'Colonia Condesa, Mexico City, CDMX, Mexico',
        location_coordinates: {
          type: 'Point',
          coordinates: [-99.1677, 19.4043] // Condesa coordinates [longitude, latitude]
        },
        member_count: 18,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Roma Norte Sustentable',
        description: 'Community group working on waste reduction, water conservation, and fair trade practices in Roma Norte. Join us for weekly markets and sustainability workshops.',
        creator_id: creatorId,
        core_values: ['clean_water', 'zero_waste', 'fair_trade'],
        membership_type: 'open',
        location_address: 'Colonia Roma Norte, Mexico City, CDMX, Mexico',
        location_coordinates: {
          type: 'Point',
          coordinates: [-99.1651, 19.4162] // Roma Norte coordinates
        },
        member_count: 12,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Polanco Clean Initiative',
        description: 'Upscale community focusing on clean air technology, electric vehicle adoption, and sustainable business practices. Perfect for professionals and environmentally conscious residents.',
        creator_id: creatorId,
        core_values: ['clean_air', 'innovation', 'safe_cities'],
        membership_type: 'application',
        location_address: 'Polanco, Miguel Hidalgo, Mexico City, CDMX, Mexico',
        location_coordinates: {
          type: 'Point',
          coordinates: [-99.1944, 19.4284] // Polanco coordinates
        },
        member_count: 8,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Xochimilco Water Guardians',
        description: 'Dedicated to preserving the ancient canal system and promoting clean water access for all. We work on water quality testing, canal cleanup, and traditional farming practices.',
        creator_id: creatorId,
        core_values: ['clean_water', 'sustainability', 'community'],
        membership_type: 'open',
        location_address: 'Xochimilco, Mexico City, CDMX, Mexico',
        location_coordinates: {
          type: 'Point',
          coordinates: [-99.1013, 19.2647] // Xochimilco coordinates
        },
        member_count: 25,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Centro Histórico Renewal',
        description: 'Historic downtown community working on urban renewal, safe walkable streets, and preserving cultural heritage while promoting sustainability.',
        creator_id: creatorId,
        core_values: ['safe_cities', 'sustainability', 'community'],
        membership_type: 'open',
        location_address: 'Centro Histórico, Cuauhtémoc, Mexico City, CDMX, Mexico',
        location_coordinates: {
          type: 'Point',
          coordinates: [-99.1332, 19.4326] // Centro Histórico coordinates
        },
        member_count: 15,
        is_active: true,
        is_verified: true
      }
    ]

    // Insert communities
    console.log('🏘️ Creating Mexico City communities...')
    const { data: communities, error: communityError } = await supabase
      .from('communities')
      .insert(mexicoCommunities)
      .select('id, name')

    if (communityError) {
      console.error('❌ Error creating communities:', communityError)
      return
    }

    console.log(`✅ Created ${communities.length} Mexico City communities:`)
    communities.forEach(c => console.log(`  • ${c.name} (${c.id})`))

    // Add community needs for each community
    console.log('\n💰 Adding community needs...')
    
    const needsData = []
    communities.forEach((community, index) => {
      const communityNeeds = [
        {
          community_id: community.id,
          title: 'Air Quality Monitoring Equipment',
          description: 'Install modern air quality sensors to track pollution levels and raise awareness about clean air initiatives.',
          funding_goal: 8000,
          current_funding: 1500,
          status: 'proposed',
          urgency_level: 'high',
          core_values: ['clean_air'],
          impact_metrics: { 'air_quality_improvement': '25%', 'community_awareness': '80%' }
        },
        {
          community_id: community.id,
          title: 'Community Composting Program',
          description: 'Set up neighborhood composting bins and education program to reduce organic waste and create community gardens.',
          funding_goal: 4500,
          current_funding: 2200,
          status: 'proposed',
          urgency_level: 'medium',
          core_values: ['zero_waste', 'sustainability'],
          impact_metrics: { 'waste_reduction': '40%', 'participants': '50 families' }
        },
        {
          community_id: community.id,
          title: 'Safe Walking Infrastructure',
          description: 'Improve sidewalks, lighting, and pedestrian crossings to create safer, more walkable neighborhoods.',
          funding_goal: 12000,
          current_funding: 800,
          status: 'proposed',
          urgency_level: 'critical',
          core_values: ['safe_cities'],
          impact_metrics: { 'safety_improvement': '60%', 'walkability_score': '+30 points' }
        }
      ]
      needsData.push(...communityNeeds)
    })

    const { data: needs, error: needsError } = await supabase
      .from('community_needs')
      .insert(needsData)
      .select('title, community_id')

    if (needsError) {
      console.error('❌ Error creating community needs:', needsError)
      return
    }

    console.log(`✅ Created ${needs.length} community needs`)

    console.log('\n🎉 Mexico City communities setup complete!')
    console.log('🗺️ Map should now show:')
    communities.forEach(c => console.log(`  📍 ${c.name}`))
    
    console.log('\n🚀 Next steps:')
    console.log('1. Visit /map to see the Mexico City communities')
    console.log('2. Map should center on Mexico City automatically')
    console.log('3. Green markers should appear for each community')
    console.log('4. Click markers to see community details and funding needs')

  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

addMexicoCommunities()
