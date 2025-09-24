import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import AdminPlaceholder from '@/components/admin/AdminPlaceholder';

export default async function AdminPage() {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error || !user) {
      redirect('/auth/login?redirect=/admin');
    }

    // Check if user has admin permissions
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('user_type, full_name, email')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      console.error('Failed to fetch profile:', profileError);
      redirect('/dashboard?error=profile_not_found');
    }

    // Only allow admin user_type to access admin panel
    if (profile.user_type !== 'admin') {
      console.warn(`Unauthorized admin access attempt by user ${user.id} with user_type: ${profile.user_type}`);
      redirect('/dashboard?error=unauthorized');
    }

    return <AdminPlaceholder title="Admin Dashboard" description="Advanced admin features are being developed. Core platform functionality is fully operational." />;
  } catch (error) {
    console.error('Admin access error:', error);
    redirect('/dashboard?error=admin_access_failed');
  }
}
