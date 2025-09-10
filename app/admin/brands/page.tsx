import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import AdminBrandVerification from '@/components/admin/AdminBrandVerification';
import {
  ArrowLeftIcon
} from '@heroicons/react/24/outline';

export default async function AdminBrandsPage() {
  const supabase = await createClient();

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/auth/login');
  }

  // Verify admin access
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_type, full_name')
    .eq('id', user.id)
    .single();

  if (profile?.user_type !== 'admin') {
    redirect('/dashboard/individual');
  }

  // Fetch brand users data
  const { data: brandUsers, error: brandUsersError } = await supabase
    .from('profiles')
    .select('id, full_name, created_at, user_type')
    .eq('user_type', 'brand')
    .order('created_at', { ascending: false });

  console.log('Admin brands - Data:', { brandUsers, brandUsersError });

  // Format brand data with additional verification info
  const brands = brandUsers?.map(brand => ({
    id: brand.id,
    companyName: brand.full_name || 'Unknown Company',
    contactPerson: brand.full_name || 'Unknown Contact',
    email: 'contact@company.com', // Would be from auth.users in real implementation
    industry: 'Technology', // Would be from additional brand profile data
    website: 'https://company.com',
    description: 'Brand description would be stored in additional profile fields',
    created_at: brand.created_at,
    verification_status: 'pending', // Would be from brand verification table
    verification_documents: [
      'Brand Registration Certificate',
      'Tax ID Documentation',
      'Company Profile'
    ],
    total_sponsored: Math.floor(Math.random() * 50000), // Would be from sponsorships table
    communities_supported: Math.floor(Math.random() * 10),
    last_activity: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
  })) || [];

  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-7xl mx-auto p-4 md:p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Link 
                href="/dashboard/admin" 
                className="flex items-center gap-2 text-medium-contrast hover:text-high-contrast"
              >
                <ArrowLeftIcon className="h-5 w-5" />
                Back to Dashboard
              </Link>
            </div>
            <h1 className="text-3xl font-bold text-high-contrast mb-2">
              Brand Verification
            </h1>
            <p className="text-medium-contrast">
              Verify and manage brand accounts on the platform.
            </p>
          </div>

          {/* Brand Verification Component */}
          <AdminBrandVerification brands={brands} />
        </main>
      </div>
    </div>
  );
}
