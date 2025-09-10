import React, { useState, useEffect } from 'react';
import { Users, Building, BadgeCheck, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import StatCard from './StatCard';
import CommunityManagementTable from './CommunityManagementTable';
import RevenueChart from './RevenueChart';

interface Stats {
  totalUsers: number;
  totalCommunities: number;
  verifiedBrands: number;
  monthlyRevenue: number;
}

const SimplifiedAdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalCommunities: 0,
    verifiedBrands: 0,
    monthlyRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch total users
      const { count: usersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .is('deleted_at', null);

      // Fetch total communities
      const { count: communitiesCount } = await supabase
        .from('communities')
        .select('*', { count: 'exact', head: true });

      // Fetch verified brands (businesses with certifications)
      const { count: verifiedBrandsCount } = await supabase
        .from('business_certifications')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalUsers: usersCount || 0,
        totalCommunities: communitiesCount || 0,
        verifiedBrands: verifiedBrandsCount || 0,
        monthlyRevenue: 0 // Placeholder for now
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const TabButton: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`pb-2 px-1 text-foreground hover:text-primary transition-colors ${
        activeTab === id ? 'border-b-2 border-primary' : ''
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform management</p>
      </div>

      {/* Simple Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard title="Communities" value={stats.totalCommunities} icon={Building} />
        <StatCard title="Verified Brands" value={stats.verifiedBrands} icon={BadgeCheck} />
        <StatCard title="Monthly Revenue" value={`$${stats.monthlyRevenue}`} icon={DollarSign} />
      </div>

      {/* Simplified Tab Navigation */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex gap-4 mb-6 border-b border-border">
          <TabButton id="overview">Overview</TabButton>
          <TabButton id="communities">Communities</TabButton>
          <TabButton id="revenue">Revenue</TabButton>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div>
            <h3 className="text-lg font-semibold mb-4 text-foreground">Recent Activity</h3>
            <div className="space-y-2">
              <p className="text-muted-foreground">No recent activity</p>
            </div>
          </div>
        )}

        {activeTab === 'communities' && (
          <div>
            <CommunityManagementTable />
          </div>
        )}

        {activeTab === 'revenue' && (
          <div>
            <h3 className="text-lg font-semibold mb-4 text-foreground">Platform Revenue (15% Commission)</h3>
            <RevenueChart />
            <div className="mt-6">
              <h4 className="font-medium mb-2 text-foreground">Recent Transactions</h4>
              <p className="text-muted-foreground">No transactions yet</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimplifiedAdminDashboard;