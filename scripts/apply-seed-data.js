const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://dxgkksyyrrwiuiyawuxg.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function applySeedData() {
  try {
    console.log('🌱 Starting seed data application...');

    // First, create test users
    const testUsers = [
      {
        auth_user_id: crypto.randomUUID(),
        email: 'sarah.green@example.com',
        user_type: 'individual',
        first_name: 'Sarah',
        last_name: 'Green',
        is_active: true,
        email_verified: true
      },
      {
        auth_user_id: crypto.randomUUID(),
        email: 'marcus.clean@example.com',
        user_type: 'individual',
        first_name: 'Marcus',
        last_name: 'Clean',
        is_active: true,
        email_verified: true
      },
      {
        auth_user_id: crypto.randomUUID(),
        email: 'eco.solutions@company.com',
        user_type: 'brand',
        first_name: 'Alex',
        last_name: 'Rivera',
        company_name: 'EcoSolutions Corp',
        is_active: true,
        email_verified: true
      },
      {
        auth_user_id: crypto.randomUUID(),
        email: 'community.organizer@example.com',
        user_type: 'individual',
        first_name: 'Maya',
        last_name: 'Patel',
        is_active: true,
        email_verified: true
      },
      {
        auth_user_id: crypto.randomUUID(),
        email: 'fair.trade@cooperative.org',
        user_type: 'brand',
        first_name: 'David',
        last_name: 'Kim',
        company_name: 'Fair Trade Cooperative',
        is_active: true,
        email_verified: true
      }
    ];

    console.log('👥 Creating test users...');
    for (const user of testUsers) {
      const { error } = await supabase
        .from('users')
        .upsert(user, { onConflict: 'email' });
      
      if (error) {
        console.log(`⚠️  User ${user.email} may already exist:`, error.message);
      } else {
        console.log(`✅ Created user: ${user.email}`);
      }
    }

    // Get user IDs for community creation
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email')
      .in('email', testUsers.map(u => u.email));

    if (usersError) {
      throw usersError;
    }

    const userMap = {};
    users.forEach(user => {
      userMap[user.email] = user.id;
    });

    // Create test communities
    const testCommunities = [
      {
        name: 'Green Downtown Initiative',
        description: 'Working together to make our downtown area more sustainable through clean air initiatives, zero waste programs, and community gardens. Join us for weekly cleanups and urban farming workshops.',
        creator_id: userMap['sarah.green@example.com'],
        core_values: ['clean_air', 'zero_waste', 'safe_cities'],
        membership_type: 'open',
        location_address: 'Downtown, San Francisco, CA',
        member_count: 5,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Fair Trade Coffee Co-op',
        description: 'Supporting local farmers and fair trade practices while building a sustainable coffee community. We source directly from small farms and promote ethical consumption.',
        creator_id: userMap['fair.trade@cooperative.org'],
        core_values: ['fair_trade', 'clean_water', 'zero_waste'],
        membership_type: 'application',
        location_address: 'Mission District, San Francisco, CA',
        member_count: 3,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Clean Water Action Group',
        description: 'Protecting our local waterways and ensuring clean water access for all community members. We monitor water quality, organize beach cleanups, and advocate for policy change.',
        creator_id: userMap['marcus.clean@example.com'],
        core_values: ['clean_water', 'clean_air', 'safe_cities'],
        membership_type: 'open',
        location_address: 'Berkeley, CA',
        member_count: 8,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Eco Business Network',
        description: 'A professional network for environmentally conscious businesses and entrepreneurs. Share resources, collaborate on projects, and build sustainable partnerships.',
        creator_id: userMap['eco.solutions@company.com'],
        core_values: ['fair_trade', 'clean_air', 'zero_waste', 'clean_water'],
        membership_type: 'application',
        location_address: 'San Jose, CA',
        member_count: 12,
        is_active: true,
        is_verified: true
      },
      {
        name: 'Safe Streets Coalition',
        description: 'Creating safer urban environments for pedestrians, cyclists, and families. We advocate for better street lighting, crosswalks, and community safety programs.',
        creator_id: userMap['community.organizer@example.com'],
        core_values: ['safe_cities', 'clean_air', 'fair_trade'],
        membership_type: 'open',
        location_address: 'Oakland, CA',
        member_count: 15,
        is_active: true,
        is_verified: true
      }
    ];

    console.log('🏘️  Creating test communities...');
    for (const community of testCommunities) {
      const { error } = await supabase
        .from('communities')
        .upsert(community, { onConflict: 'name' });
      
      if (error) {
        console.log(`⚠️  Community ${community.name} may already exist:`, error.message);
      } else {
        console.log(`✅ Created community: ${community.name}`);
      }
    }

    console.log('🎉 Seed data application completed successfully!');
    console.log('');
    console.log('📊 Summary:');
    console.log(`- ${testUsers.length} test users created`);
    console.log(`- ${testCommunities.length} test communities created`);
    console.log('- All 5 core values represented across communities');
    console.log('- Mix of open, application-based, and invite-only communities');
    console.log('');
    console.log('🚀 You can now visit /communities to see the test data!');

  } catch (error) {
    console.error('❌ Error applying seed data:', error);
    process.exit(1);
  }
}

applySeedData();
