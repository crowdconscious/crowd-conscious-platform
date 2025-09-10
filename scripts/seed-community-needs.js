// Simple script to seed community needs data for testing sponsorship flow
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedCommunityNeeds() {
  try {
    console.log('🌱 Seeding community needs data...');

    // First, let's create some communities if they don't exist
    const { data: existingCommunities } = await supabase
      .from('communities')
      .select('id, name')
      .limit(5);

    let communityIds = [];

    if (!existingCommunities || existingCommunities.length === 0) {
      console.log('📍 Creating sample communities...');
      
      const sampleCommunities = [
        {
          name: 'Green Valley Collective',
          description: 'A community focused on sustainable living and environmental conservation.',
          core_values: ['clean_water', 'clean_air', 'zero_waste'],
          location: 'Portland, OR',
          is_active: true
        },
        {
          name: 'Downtown Sustainability',
          description: 'Urban community promoting sustainable practices in city living.',
          core_values: ['clean_air', 'safe_cities', 'zero_waste'],
          location: 'Austin, TX',
          is_active: true
        },
        {
          name: 'Riverside Neighborhood',
          description: 'Riverfront community working on water conservation and local food systems.',
          core_values: ['clean_water', 'fair_trade', 'zero_waste'],
          location: 'Denver, CO',
          is_active: true
        }
      ];

      const { data: createdCommunities, error: communityError } = await supabase
        .from('communities')
        .insert(sampleCommunities)
        .select('id');

      if (communityError) {
        console.error('Error creating communities:', communityError);
        return;
      }

      communityIds = createdCommunities.map(c => c.id);
      console.log(`✅ Created ${communityIds.length} communities`);
    } else {
      communityIds = existingCommunities.map(c => c.id);
      console.log(`✅ Using ${communityIds.length} existing communities`);
    }

    // Now create community needs
    const sampleNeeds = [
      {
        community_id: communityIds[0],
        title: 'Clean Water Access Project',
        description: 'Install water filtration systems in 50 households lacking access to clean drinking water. This initiative will provide safe, reliable water sources and reduce waterborne diseases in our community.',
        category: 'infrastructure',
        funding_goal: 15000,
        current_funding: 4500,
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 days from now
        priority: 'critical',
        status: 'validated',
        impact_metrics: {
          beneficiaries: 200,
          timeline: '3 months',
          measurable_outcomes: [
            '50 households with clean water access',
            '80% reduction in waterborne illness',
            'Community health education program'
          ]
        }
      },
      {
        community_id: communityIds[1],
        title: 'Community Garden & Composting Hub',
        description: 'Create a community garden with integrated composting system to promote local food production, reduce waste, and strengthen community bonds through shared growing spaces.',
        category: 'environment',
        funding_goal: 8500,
        current_funding: 2100,
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days from now
        priority: 'high',
        status: 'validated',
        impact_metrics: {
          beneficiaries: 150,
          timeline: '6 months',
          measurable_outcomes: [
            '30 family garden plots',
            '500 lbs/month food production',
            '90% waste diversion rate'
          ]
        }
      },
      {
        community_id: communityIds[2],
        title: 'Solar-Powered Community Center',
        description: 'Install solar panels and energy storage system for the community center, reducing carbon footprint and providing emergency power during outages.',
        category: 'infrastructure',
        funding_goal: 25000,
        current_funding: 8750,
        deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days from now
        priority: 'high',
        status: 'validated',
        impact_metrics: {
          beneficiaries: 500,
          timeline: '4 months',
          measurable_outcomes: [
            '80% energy cost reduction',
            '15 tons CO2 saved annually',
            'Emergency power for 200 households'
          ]
        }
      },
      {
        community_id: communityIds[0],
        title: 'Urban Bike Share Program',
        description: 'Establish a community bike sharing program to reduce vehicle emissions and promote healthy transportation alternatives.',
        category: 'social',
        funding_goal: 12000,
        current_funding: 3200,
        deadline: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000).toISOString(),
        priority: 'medium',
        status: 'validated',
        impact_metrics: {
          beneficiaries: 300,
          timeline: '5 months',
          measurable_outcomes: [
            '20 bike stations installed',
            '50% reduction in short car trips',
            'Improved community health metrics'
          ]
        }
      },
      {
        community_id: communityIds[1],
        title: 'E-Waste Recycling Center',
        description: 'Build a local electronic waste recycling facility to properly dispose of electronic devices and recover valuable materials.',
        category: 'environment',
        funding_goal: 18000,
        current_funding: 5400,
        deadline: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
        priority: 'medium',
        status: 'validated',
        impact_metrics: {
          beneficiaries: 800,
          timeline: '8 months',
          measurable_outcomes: [
            '5000 devices recycled annually',
            '90% material recovery rate',
            'Toxic waste prevention'
          ]
        }
      }
    ];

    const { data: createdNeeds, error: needsError } = await supabase
      .from('community_needs')
      .insert(sampleNeeds)
      .select('id, title');

    if (needsError) {
      console.error('Error creating community needs:', needsError);
      return;
    }

    console.log(`✅ Created ${createdNeeds.length} community needs:`);
    createdNeeds.forEach(need => {
      console.log(`   • ${need.title}`);
    });

    console.log('\n🎉 Successfully seeded community needs data!');
    console.log('You can now test the sponsorship flow at: http://localhost:3000/sponsor-demo');

  } catch (error) {
    console.error('❌ Error seeding data:', error);
  }
}

// Run the seeding function
seedCommunityNeeds();


