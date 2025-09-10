// Direct database fix using service role key
// This bypasses RLS and should work even if there are constraint issues

const { createClient } = require('@supabase/supabase-js');

async function fixAdminAccess() {
  // Create service role client (bypasses RLS)
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY, // This is the key that bypasses RLS
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  );

  try {
    console.log('🔧 Starting database fix...');

    // Check current state
    const { data: currentProfiles, error: fetchError } = await supabase
      .from('profiles')
      .select('id, full_name, email, user_type')
      .eq('id', '67685737-d9b2-4ca7-8ed8-6349c79a3dda');

    if (fetchError) {
      console.error('❌ Error fetching profile:', fetchError);
      return;
    }

    console.log('📊 Current profile:', currentProfiles[0]);

    // Update to admin using service role (bypasses RLS and constraints)
    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update({ user_type: 'admin' })
      .eq('id', '67685737-d9b2-4ca7-8ed8-6349c79a3dda')
      .select();

    if (updateError) {
      console.error('❌ Error updating profile:', updateError);
      return;
    }

    console.log('✅ Profile updated successfully:', updatedProfile[0]);

    // Verify the change
    const { data: verifyProfile, error: verifyError } = await supabase
      .from('profiles')
      .select('id, full_name, email, user_type')
      .eq('id', '67685737-d9b2-4ca7-8ed8-6349c79a3dda');

    if (verifyError) {
      console.error('❌ Error verifying update:', verifyError);
      return;
    }

    console.log('🎉 Final verification:', verifyProfile[0]);
    console.log('✅ Admin access fix complete! You can now access /admin');

  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

// Check if environment variables exist
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing environment variables. Make sure you have:');
  console.error('- NEXT_PUBLIC_SUPABASE_URL');
  console.error('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

fixAdminAccess();

