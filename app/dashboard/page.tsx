import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = await createClient();

  // Check if user is authenticated
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // Get user profile to determine user type
  const { data: userProfile, error: profileError } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single();

  console.log('Dashboard redirect - User ID:', user.id);
  console.log('Dashboard redirect - Profile data:', userProfile);
  console.log('Dashboard redirect - Profile error:', profileError);

  if (profileError) {
    console.error('Error fetching user profile:', profileError);
    // If profile doesn't exist, redirect to profile setup instead of assuming individual
    redirect('/profile?setup=true');
  }

  // Default to individual for safety - avoid admin redirect loops
  const userType = userProfile?.user_type || 'individual';
  console.log('Dashboard redirect - Final user type:', userType);

  // Redirect to appropriate dashboard based on user type
  switch (userType) {
    case 'brand':
      redirect('/dashboard/brand');
    case 'admin':
      // Only redirect to admin if user is confirmed admin and not in a loop
      redirect('/dashboard/admin');
    case 'individual':
    default:
      redirect('/dashboard/individual');
  }
}