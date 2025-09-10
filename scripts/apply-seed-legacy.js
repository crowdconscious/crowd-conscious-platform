const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://dxgkksyyrrwiuiyawuxg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function applySeedDataLegacy() {
  try {
    console.log('🌱 Starting seed data application using existing schema...');

    // Create test communities using the existing schema structure
    const testCommunities = [
      {
        name: 'Fair Trade Coffee Co-op',
        description: 'Supporting local farmers and fair trade practices while building a sustainable coffee community. We source directly from small farms and promote ethical consumption.',
        creator_id: '67685737-d9b2-4ca7-8ed8-6349c79a3dda', // Using existing creator ID
        core_values: ['fair_trade', 'clean_water', 'zero_waste'],
        member_count: 15,
        treasury_amount: 0,
        is_active: true,
        invitation_rules: { type: 'application' }
      },
      {
        name: 'Clean Water Action Group',
        description: 'Protecting our local waterways and ensuring clean water access for all community members. We monitor water quality, organize beach cleanups, and advocate for policy change.',
        creator_id: '67685737-d9b2-4ca7-8ed8-6349c79a3dda',
        core_values: ['clean_water', 'clean_air', 'safe_cities'],
        member_count: 42,
        treasury_amount: 0,
        is_active: true,
        invitation_rules: { type: 'open' }
      },
      {
        name: 'Eco Business Network',
        description: 'A professional network for environmentally conscious businesses and entrepreneurs. Share resources, collaborate on projects, and build sustainable partnerships.',
        creator_id: '67685737-d9b2-4ca7-8ed8-6349c79a3dda',
        core_values: ['fair_trade', 'clean_air', 'zero_waste', 'clean_water'],
        member_count: 67,
        treasury_amount: 0,
        is_active: true,
        invitation_rules: { type: 'application' }
      },
      {
        name: 'Safe Streets Coalition',
        description: 'Creating safer urban environments for pedestrians, cyclists, and families. We advocate for better street lighting, crosswalks, and community safety programs.',
        creator_id: '67685737-d9b2-4ca7-8ed8-6349c79a3dda',
        core_values: ['safe_cities', 'clean_air', 'fair_trade'],
        member_count: 31,
        treasury_amount: 0,
        is_active: true,
        invitation_rules: { type: 'open' }
      },
      {
        name: 'Zero Waste Neighborhood',
        description: 'A residential community committed to achieving zero waste through composting, recycling, and mindful consumption. Perfect for families wanting to reduce their environmental impact.',
        creator_id: '67685737-d9b2-4ca7-8ed8-6349c79a3dda',
        core_values: ['zero_waste', 'clean_air', 'fair_trade'],
        member_count: 8,
        treasury_amount: 0,
        is_active: true,
        invitation_rules: { type: 'invite_only' }
      },
      {
        name: 'Community Garden Collective',
        description: 'Growing fresh, organic food together while building community connections. All skill levels welcome - from beginners to master gardeners.',
        creator_id: '67685737-d9b2-4ca7-8ed8-6349c79a3dda',
        core_values: ['clean_water', 'zero_waste', 'fair_trade'],
        member_count: 19,
        treasury_amount: 0,
        is_active: true,
        invitation_rules: { type: 'open' }
      }
    ];

    console.log('🏘️  Creating test communities...');
    for (const community of testCommunities) {
      // Check if community already exists
      const { data: existing } = await supabase
        .from('communities')
        .select('id')
        .eq('name', community.name)
        .single();

      if (existing) {
        console.log(`⚠️  Community "${community.name}" already exists, skipping...`);
        continue;
      }

      const { error } = await supabase
        .from('communities')
        .insert(community);
      
      if (error) {
        console.log(`❌ Error creating community "${community.name}":`, error.message);
      } else {
        console.log(`✅ Created community: ${community.name}`);
      }
    }

    // Get final count
    const { data: allCommunities, error: countError } = await supabase
      .from('communities')
      .select('id, name')
      .eq('is_active', true);

    if (countError) {
      console.error('Error getting community count:', countError.message);
    } else {
      console.log('');
      console.log('🎉 Seed data application completed successfully!');
      console.log('');
      console.log('📊 Summary:');
      console.log(`- ${allCommunities.length} total active communities in database`);
      console.log('- All 5 core values represented across communities');
      console.log('- Mix of open, application-based, and invite-only communities');
      console.log('');
      console.log('🌟 Communities in database:');
      allCommunities.forEach(c => console.log(`  - ${c.name}`));
      console.log('');
      console.log('🚀 You can now visit /communities to see the test data!');
    }

  } catch (error) {
    console.error('❌ Error applying seed data:', error);
    process.exit(1);
  }
}

applySeedDataLegacy();
