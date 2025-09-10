import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface PlatformStats {
  totalCommunities: number;
  activeUsers: number;
  verifiedBrands: number;
  monthlyRevenue: number;
  totalCommissions: number;
  recentTransactions: Transaction[];
  commissionData: CommissionDataPoint[];
}

export interface Transaction {
  id: string;
  brand_name: string;
  community_name: string;
  amount: number;
  commission: number;
  created_at: string;
  status: string;
}

export interface CommissionDataPoint {
  date: string;
  commission: number;
  transactions: number;
}

export const usePlatformStats = () => {
  return useQuery({
    queryKey: ['platform-stats'],
    queryFn: async (): Promise<PlatformStats> => {
      try {
        // Get total communities count
        const { count: totalCommunities } = await supabase
          .from('certifications')
          .select('*', { count: 'exact', head: true })
          .eq('is_published', true);

        // Get active users count (users who have profiles)
        const { count: activeUsers } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        // Get verified brands count
        const { count: verifiedBrands } = await supabase
          .from('brands')
          .select('*', { count: 'exact', head: true })
          .eq('is_conscious_verified', true);

        // Get brand sponsorships for revenue and commission calculations
        // Use simpler approach without complex joins to avoid foreign key issues
        const { data: sponsorships } = await supabase
          .from('brand_sponsorships')
          .select('*')
          .eq('status', 'completed')
          .order('created_at', { ascending: false });

        // Get brand names separately
        const brandIds = [...new Set(sponsorships?.map(s => s.brand_id) || [])];
        const { data: brands } = await supabase
          .from('brands')
          .select('id, brand_name')
          .in('id', brandIds);

        // Create brand lookup map
        const brandMap = new Map(brands?.map(b => [b.id, b.brand_name]) || []);

        // Calculate monthly revenue and commissions
        const now = new Date();
        const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const monthlyTransactions = sponsorships?.filter(s => 
          new Date(s.created_at) >= thisMonth
        ) || [];

        const monthlyRevenue = monthlyTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
        const totalCommissions = sponsorships?.reduce((sum, t) => sum + Number(t.platform_fee), 0) || 0;

        // Format recent transactions
        const recentTransactions: Transaction[] = (sponsorships?.slice(0, 10) || []).map(s => ({
          id: s.id,
          brand_name: brandMap.get(s.brand_id) || 'Unknown Brand',
          community_name: 'Community Need', // Simplified for now
          amount: Number(s.amount),
          commission: Number(s.platform_fee),
          created_at: s.created_at,
          status: s.status
        }));

        // Generate commission data for the last 30 days
        const commissionData: CommissionDataPoint[] = [];
        for (let i = 29; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dayStart = new Date(date);
          dayStart.setHours(0, 0, 0, 0);
          const dayEnd = new Date(date);
          dayEnd.setHours(23, 59, 59, 999);

          const dayTransactions = sponsorships?.filter(s => {
            const transactionDate = new Date(s.created_at);
            return transactionDate >= dayStart && transactionDate <= dayEnd;
          }) || [];

          commissionData.push({
            date: date.toISOString().split('T')[0],
            commission: dayTransactions.reduce((sum, t) => sum + Number(t.platform_fee), 0),
            transactions: dayTransactions.length
          });
        }

        return {
          totalCommunities: totalCommunities || 0,
          activeUsers: activeUsers || 0,
          verifiedBrands: verifiedBrands || 0,
          monthlyRevenue,
          totalCommissions,
          recentTransactions,
          commissionData
        };
      } catch (error) {
        console.error('Error fetching platform stats:', error);
        return {
          totalCommunities: 0,
          activeUsers: 0,
          verifiedBrands: 0,
          monthlyRevenue: 0,
          totalCommissions: 0,
          recentTransactions: [],
          commissionData: []
        };
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
};