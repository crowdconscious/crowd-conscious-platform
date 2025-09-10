import { createBrowserClient } from '@supabase/ssr';

// Client-side Supabase client for admin operations
export const createAdminClient = () => {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
};

// Admin API Functions

export interface AdminStats {
  total_users: number;
  total_businesses: number;
  total_communities: number;
  pending_approvals: number;
  flagged_content: number;
  total_revenue: number;
  user_growth: number;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: 'user' | 'business' | 'admin';
  status: 'active' | 'suspended' | 'pending';
  created_at: string;
  last_active_at: string;
  communities_count: number;
  certifications_count: number;
}

export interface Business {
  id: string;
  user_id: string;
  name: string;
  email: string;
  category: string;
  location: string;
  description: string;
  status: 'verified' | 'pending' | 'rejected' | 'under_review';
  certifications_count: number;
  revenue: number;
  created_at: string;
  last_activity: string;
}

export interface FlaggedContent {
  id: string;
  content_type: 'post' | 'comment' | 'event' | 'poll' | 'image';
  title: string;
  content: string;
  author_id: string;
  reported_by: string[];
  report_count: number;
  reason: string;
  status: 'pending' | 'approved' | 'removed' | 'under_review';
  severity: 'low' | 'medium' | 'high' | 'critical';
  community_id?: string;
  created_at: string;
  reported_at: string;
}

// Get admin dashboard statistics
export async function getAdminStats(): Promise<AdminStats> {
  const supabase = createAdminClient();
  
  const { data, error } = await supabase.rpc('get_admin_stats');
  
  if (error) {
    console.error('Error fetching admin stats:', error);
    throw error;
  }
  
  return data;
}

// Get all users with pagination and filtering
export async function getUsers(params: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
} = {}): Promise<{ users: UserProfile[]; total: number }> {
  const supabase = createAdminClient();
  const { page = 1, limit = 10, search, role, status } = params;
  const offset = (page - 1) * limit;
  
  let query = supabase
    .from('profiles')
    .select('*', { count: 'exact' });
  
  if (search) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
  }
  
  if (role && role !== 'all') {
    query = query.eq('role', role);
  }
  
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  
  query = query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  const { data, error, count } = await query;
  
  if (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
  
  return {
    users: data || [],
    total: count || 0
  };
}

// Get all businesses with pagination and filtering
export async function getBusinesses(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
} = {}): Promise<{ businesses: Business[]; total: number }> {
  const supabase = createAdminClient();
  const { page = 1, limit = 10, search, category, status } = params;
  const offset = (page - 1) * limit;
  
  let query = supabase
    .from('businesses')
    .select('*', { count: 'exact' });
  
  if (search) {
    query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
  }
  
  if (category && category !== 'all') {
    query = query.eq('category', category);
  }
  
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  
  query = query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  const { data, error, count } = await query;
  
  if (error) {
    console.error('Error fetching businesses:', error);
    throw error;
  }
  
  return {
    businesses: data || [],
    total: count || 0
  };
}

// Get flagged content with pagination and filtering
export async function getFlaggedContent(params: {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  status?: string;
  severity?: string;
} = {}): Promise<{ content: FlaggedContent[]; total: number }> {
  const supabase = createAdminClient();
  const { page = 1, limit = 10, search, type, status, severity } = params;
  const offset = (page - 1) * limit;
  
  let query = supabase
    .from('flagged_content')
    .select('*', { count: 'exact' });
  
  if (search) {
    query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`);
  }
  
  if (type && type !== 'all') {
    query = query.eq('content_type', type);
  }
  
  if (status && status !== 'all') {
    query = query.eq('status', status);
  }
  
  if (severity && severity !== 'all') {
    query = query.eq('severity', severity);
  }
  
  query = query
    .order('reported_at', { ascending: false })
    .range(offset, offset + limit - 1);
  
  const { data, error, count } = await query;
  
  if (error) {
    console.error('Error fetching flagged content:', error);
    throw error;
  }
  
  return {
    content: data || [],
    total: count || 0
  };
}

// Update user status
export async function updateUserStatus(userId: string, status: 'active' | 'suspended' | 'pending'): Promise<void> {
  const supabase = createAdminClient();
  
  const { error } = await supabase
    .from('profiles')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', userId);
  
  if (error) {
    console.error('Error updating user status:', error);
    throw error;
  }
  
  // Log admin action
  await logAdminAction('update_user_status', 'user', userId, { status });
}

// Update business status
export async function updateBusinessStatus(businessId: string, status: 'verified' | 'pending' | 'rejected' | 'under_review'): Promise<void> {
  const supabase = createAdminClient();
  
  const { error } = await supabase
    .from('businesses')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', businessId);
  
  if (error) {
    console.error('Error updating business status:', error);
    throw error;
  }
  
  // Log admin action
  await logAdminAction('update_business_status', 'business', businessId, { status });
}

// Update flagged content status
export async function updateContentStatus(contentId: string, status: 'pending' | 'approved' | 'removed' | 'under_review'): Promise<void> {
  const supabase = createAdminClient();
  
  const { error } = await supabase
    .from('flagged_content')
    .update({ status })
    .eq('id', contentId);
  
  if (error) {
    console.error('Error updating content status:', error);
    throw error;
  }
  
  // Log admin action
  await logAdminAction('moderate_content', 'content', contentId, { status });
}

// Log admin action
export async function logAdminAction(
  actionType: string, 
  targetType?: string, 
  targetId?: string, 
  details: any = {}
): Promise<void> {
  const supabase = createAdminClient();
  
  const { error } = await supabase.rpc('log_admin_action', {
    action_type: actionType,
    target_type: targetType,
    target_id: targetId,
    details: details
  });
  
  if (error) {
    console.error('Error logging admin action:', error);
  }
}

// Get analytics data
export async function getAnalyticsData(timeRange: string = '30d') {
  const supabase = createAdminClient();
  
  // Calculate date range
  const endDate = new Date();
  const startDate = new Date();
  
  switch (timeRange) {
    case '7d':
      startDate.setDate(endDate.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(endDate.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(endDate.getDate() - 90);
      break;
    case '1y':
      startDate.setFullYear(endDate.getFullYear() - 1);
      break;
    default:
      startDate.setDate(endDate.getDate() - 30);
  }
  
  // Get user growth data
  const { data: userGrowth, error: userError } = await supabase
    .from('profiles')
    .select('created_at')
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
    .order('created_at');
  
  // Get business metrics
  const { data: businessMetrics, error: businessError } = await supabase
    .from('businesses')
    .select('category, revenue')
    .eq('status', 'verified');
  
  // Get community engagement
  const { data: communities, error: communityError } = await supabase
    .from('communities')
    .select('name, members_count, engagement_rate')
    .eq('status', 'active')
    .order('engagement_rate', { ascending: false })
    .limit(5);
  
  if (userError || businessError || communityError) {
    console.error('Error fetching analytics:', { userError, businessError, communityError });
    throw new Error('Failed to fetch analytics data');
  }
  
  // Process data for charts
  const userActivityByDay = processUserGrowthData(userGrowth || []);
  const businessByCategory = processBusinessMetrics(businessMetrics || []);
  const topCommunities = communities || [];
  
  return {
    userActivity: userActivityByDay,
    businessMetrics: businessByCategory,
    topCommunities
  };
}

// Helper functions for data processing
function processUserGrowthData(userData: any[]) {
  const dayGroups: { [key: string]: number } = {};
  
  userData.forEach(user => {
    const date = new Date(user.created_at).toISOString().split('T')[0];
    dayGroups[date] = (dayGroups[date] || 0) + 1;
  });
  
  return Object.entries(dayGroups).map(([date, count]) => ({
    date,
    newUsers: count,
    activeUsers: count * (0.7 + Math.random() * 0.3), // Simulated active users
    engagementRate: Math.floor(60 + Math.random() * 30)
  }));
}

function processBusinessMetrics(businessData: any[]) {
  const categoryGroups: { [key: string]: { count: number; revenue: number } } = {};
  
  businessData.forEach(business => {
    if (!categoryGroups[business.category]) {
      categoryGroups[business.category] = { count: 0, revenue: 0 };
    }
    categoryGroups[business.category].count += 1;
    categoryGroups[business.category].revenue += parseFloat(business.revenue) || 0;
  });
  
  return Object.entries(categoryGroups).map(([category, data]) => ({
    category,
    count: data.count,
    revenue: data.revenue
  }));
}
