#!/usr/bin/env tsx

/**
 * Script to add community needs to the database for testing sponsorship flow
 * 
 * Run with: npx tsx scripts/add-community-needs.ts
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Load environment variables
config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing required environment variables')
  process.exit(1)
}

// Use service role if available, otherwise anon key
const supabaseKey = supabaseServiceKey || supabaseAnonKey
const isServiceRole = !!supabaseServiceKey

console.log(`🔑 Using ${isServiceRole ? 'Service Role' : 'Anonymous'} key`)

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function addCommunityNeeds() {
  console.log('🚀 Adding Community Needs for Sponsorship Testing...\n')

  try {
    // First, fetch existing communities
    const { data: communities, error: communitiesError } = await supabase
      .from('communities')
      .select('id, name, description, creator_id')
      .eq('is_active', true)
      .limit(5)

    if (communitiesError) {
      throw new Error(`Failed to fetch communities: ${communitiesError.message}`)
    }

    if (!communities || communities.length === 0) {
      console.log('❌ No communities found to add needs to')
      return
    }

    console.log(`✅ Found ${communities.length} communities:`)
    communities.forEach((community, index) => {
      console.log(`   ${index + 1}. ${community.name} (${community.id})`)
    })
    console.log('')

    // Sample community needs data
    const needsTemplates = [
      {
        title: "Clean Water Access Project",
        description: "Install water filtration systems in 50 households lacking access to clean drinking water. This initiative will provide safe, reliable water sources and reduce waterborne diseases in our community.",
        funding_goal: 15000,
        urgency_level: 5,
        impact_metrics: {
          beneficiaries: 200,
          timeline: "3 months",
          outcomes: [
            "50 households with clean water access",
            "80% reduction in waterborne illness",
            "Community health education program"
          ]
        }
      },
      {
        title: "Community Garden & Composting Hub",
        description: "Create a community garden with integrated composting system to promote local food production, reduce waste, and strengthen community bonds through shared growing spaces.",
        funding_goal: 8500,
        urgency_level: 3,
        impact_metrics: {
          beneficiaries: 150,
          timeline: "6 months",
          outcomes: [
            "30 family garden plots",
            "500 lbs/month food production",
            "90% waste diversion rate"
          ]
        }
      },
      {
        title: "Solar-Powered Community Center",
        description: "Install solar panels and energy storage system for the community center, reducing carbon footprint and providing emergency power during outages.",
        funding_goal: 25000,
        urgency_level: 2,
        impact_metrics: {
          beneficiaries: 500,
          timeline: "4 months",
          outcomes: [
            "80% energy cost reduction",
            "15 tons CO2 saved annually",
            "Emergency power for 200 households"
          ]
        }
      },
      {
        title: "Youth Skills Development Program",
        description: "Establish a vocational training center offering digital literacy, entrepreneurship, and technical skills to empower local youth with employment opportunities.",
        funding_goal: 12000,
        urgency_level: 4,
        impact_metrics: {
          beneficiaries: 75,
          timeline: "8 months",
          outcomes: [
            "75 youth trained in digital skills",
            "60% job placement rate",
            "10 new local businesses launched"
          ]
        }
      },
      {
        title: "Safe Streets Initiative",
        description: "Improve community safety through better lighting, pedestrian infrastructure, and neighborhood watch programs to create safer public spaces for all residents.",
        funding_goal: 18500,
        urgency_level: 4,
        impact_metrics: {
          beneficiaries: 800,
          timeline: "5 months",
          outcomes: [
            "50% reduction in safety incidents",
            "20 new street lights installed",
            "Community watch network established"
          ]
        }
      }
    ]

    // Create needs for each community
    const needsToCreate = []
    
    for (let i = 0; i < communities.length && i < needsTemplates.length; i++) {
      const community = communities[i]
      const template = needsTemplates[i]
      
      const need = {
        community_id: community.id,
        created_by: community.creator_id,
        title: template.title,
        description: template.description,
        funding_goal: template.funding_goal,
        current_funding: Math.floor(template.funding_goal * Math.random() * 0.3), // 0-30% initial funding
        urgency_level: template.urgency_level,
        status: 'proposed',
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days from now
        impact_metrics: template.impact_metrics,
        currency: 'USD'
      }
      
      needsToCreate.push(need)
    }

    // Insert the needs into the database
    const { data: createdNeeds, error: insertError } = await supabase
      .from('community_needs')
      .insert(needsToCreate)
      .select()

    if (insertError) {
      throw new Error(`Failed to create community needs: ${insertError.message}`)
    }

    console.log(`✅ Successfully created ${createdNeeds.length} community needs:`)
    createdNeeds.forEach((need, index) => {
      console.log(`   ${index + 1}. ${need.title}`)
      console.log(`      Community: ${communities.find(c => c.id === need.community_id)?.name}`)
      console.log(`      Funding Goal: $${need.funding_goal}`)
      console.log(`      Current Funding: $${need.current_funding}`)
      console.log(`      Urgency Level: ${need.urgency_level}/5`)
      console.log(`      Status: ${need.status}`)
      console.log(`      Need ID: ${need.id}`)
      console.log('')
    })

    console.log('🎉 Community needs added successfully!')
    console.log('💡 You can now visit /sponsor-demo to see real community sponsorship opportunities!')

  } catch (error) {
    console.error('❌ Error:', error)
    process.exit(1)
  }
}

// Run the script
addCommunityNeeds().catch(console.error)
