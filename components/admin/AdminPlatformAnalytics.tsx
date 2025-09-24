'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Building, 
  Calendar,
  DollarSign,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  PieChart,
  Activity,
  Globe
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PlatformStats {
  totalUsers: number;
  totalCommunities: number;
  totalActions: number;
  totalBrands: number;
  activeUsers: number;
  monthlyGrowth: {
    users: number;
    communities: number;
    actions: number;
  };
  topCommunities: Array<{
    id: string;
    name: string;
    memberCount: number;
    actionsCount: number;
    coreValues: string[];
  }>;
  userTypeDistribution: {
    individual: number;
    brand: number;
    admin: number;
  };
  coreValueAnalytics: Array<{
    value: string;
    count: number;
    percentage: number;
  }>;
  activityTrend: Array<{
    date: string;
    users: number;
    communities: number;
    actions: number;
  }>;
}

const AdminPlatformAnalytics = () => {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<string>('30d');
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const startDate = new Date();
      
      // Calculate date range
      switch (timeRange) {
        case '7d':
          startDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
      }

      // Fetch total counts
      const [
        { count: totalUsers },
        { count: totalCommunities },
        { count: totalActions },
        { data: userTypes },
        { data: communities },
        { data: actions }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('communities').select('*', { count: 'exact', head: true }),
        supabase.from('actions').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('user_type'),
        supabase.from('communities').select('*'),
        supabase.from('actions').select('*')
      ]);

      // Calculate user type distribution
      const userTypeDistribution = {
        individual: userTypes?.filter(u => u.user_type === 'individual').length || 0,
        brand: userTypes?.filter(u => u.user_type === 'brand').length || 0,
        admin: userTypes?.filter(u => u.user_type === 'admin').length || 0,
      };

      // Get top communities with member counts
      const topCommunitiesData = await Promise.all(
        (communities || []).slice(0, 10).map(async (community) => {
          const { count: memberCount } = await supabase
            .from('community_members')
            .select('*', { count: 'exact', head: true })
            .eq('community_id', community.id);

          const { count: actionsCount } = await supabase
            .from('actions')
            .select('*', { count: 'exact', head: true })
            .eq('community_id', community.id);

          return {
            id: community.id,
            name: community.name,
            memberCount: memberCount || 0,
            actionsCount: actionsCount || 0,
            coreValues: community.core_values || []
          };
        })
      );

      // Sort by member count
      const topCommunities = topCommunitiesData
        .sort((a, b) => b.memberCount - a.memberCount)
        .slice(0, 5);

      // Calculate core value analytics
      const allCoreValues = (communities || [])
        .flatMap(c => c.core_values || []);
      
      const coreValueCounts = allCoreValues.reduce((acc, value) => {
        acc[value] = (acc[value] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const totalCoreValueInstances = (Object.values(coreValueCounts) as number[]).reduce((sum: number, count: number) => sum + count, 0);
      
      const coreValueAnalytics = Object.entries(coreValueCounts).map(([value, count]) => ({
        value: value.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
        count: count as number,
        percentage: Math.round(((count as number) / totalCoreValueInstances) * 100)
      })).sort((a, b) => b.count - a.count);

      // Calculate monthly growth (simplified - compare with previous period)
      const previousPeriodStart = new Date(startDate);
      const periodLength = now.getTime() - startDate.getTime();
      previousPeriodStart.setTime(previousPeriodStart.getTime() - periodLength);

      const [
        { count: previousUsers },
        { count: previousCommunities },
        { count: previousActions }
      ] = await Promise.all([
        supabase.from('profiles')
          .select('*', { count: 'exact', head: true })
          .lt('created_at', startDate.toISOString()),
        supabase.from('communities')
          .select('*', { count: 'exact', head: true })
          .lt('created_at', startDate.toISOString()),
        supabase.from('actions')
          .select('*', { count: 'exact', head: true })
          .lt('created_at', startDate.toISOString())
      ]);

      const currentPeriodUsers = (totalUsers || 0) - (previousUsers || 0);
      const currentPeriodCommunities = (totalCommunities || 0) - (previousCommunities || 0);
      const currentPeriodActions = (totalActions || 0) - (previousActions || 0);

      setStats({
        totalUsers: totalUsers || 0,
        totalCommunities: totalCommunities || 0,
        totalActions: totalActions || 0,
        totalBrands: userTypeDistribution.brand,
        activeUsers: currentPeriodUsers,
        monthlyGrowth: {
          users: currentPeriodUsers,
          communities: currentPeriodCommunities,
          actions: currentPeriodActions
        },
        topCommunities,
        userTypeDistribution,
        coreValueAnalytics,
        activityTrend: [] // Simplified for now
      });

    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      toast({
        title: "Error",
        description: "Failed to fetch analytics data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return 'text-green-600';
    if (growth < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) return <ArrowUpRight className="h-4 w-4" />;
    if (growth < 0) return <ArrowDownRight className="h-4 w-4" />;
    return null;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Platform Analytics</CardTitle>
          <CardDescription>Loading analytics...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Platform Analytics</CardTitle>
          <CardDescription>No analytics data available</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Platform Analytics
              </CardTitle>
              <CardDescription>
                Comprehensive insights into platform performance and user engagement
              </CardDescription>
            </div>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Time Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 days</SelectItem>
                <SelectItem value="30d">30 days</SelectItem>
                <SelectItem value="90d">90 days</SelectItem>
                <SelectItem value="1y">1 year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-3xl font-bold">{formatNumber(stats.totalUsers)}</p>
                    <div className={`flex items-center mt-1 ${getGrowthColor(stats.monthlyGrowth.users)}`}>
                      {getGrowthIcon(stats.monthlyGrowth.users)}
                      <span className="text-sm font-medium ml-1">
                        +{stats.monthlyGrowth.users} this period
                      </span>
                    </div>
                  </div>
                  <Users className="h-12 w-12 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Communities</p>
                    <p className="text-3xl font-bold">{formatNumber(stats.totalCommunities)}</p>
                    <div className={`flex items-center mt-1 ${getGrowthColor(stats.monthlyGrowth.communities)}`}>
                      {getGrowthIcon(stats.monthlyGrowth.communities)}
                      <span className="text-sm font-medium ml-1">
                        +{stats.monthlyGrowth.communities} this period
                      </span>
                    </div>
                  </div>
                  <Globe className="h-12 w-12 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Actions</p>
                    <p className="text-3xl font-bold">{formatNumber(stats.totalActions)}</p>
                    <div className={`flex items-center mt-1 ${getGrowthColor(stats.monthlyGrowth.actions)}`}>
                      {getGrowthIcon(stats.monthlyGrowth.actions)}
                      <span className="text-sm font-medium ml-1">
                        +{stats.monthlyGrowth.actions} this period
                      </span>
                    </div>
                  </div>
                  <Activity className="h-12 w-12 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Brand Partners</p>
                    <p className="text-3xl font-bold">{formatNumber(stats.totalBrands)}</p>
                    <div className="flex items-center mt-1 text-gray-600">
                      <span className="text-sm font-medium">
                        {Math.round((stats.totalBrands / stats.totalUsers) * 100)}% of users
                      </span>
                    </div>
                  </div>
                  <Building className="h-12 w-12 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Type Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  User Type Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                      <span className="text-sm font-medium">Individual Users</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{stats.userTypeDistribution.individual}</p>
                      <p className="text-xs text-gray-500">
                        {Math.round((stats.userTypeDistribution.individual / stats.totalUsers) * 100)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-purple-500 mr-2"></div>
                      <span className="text-sm font-medium">Brands</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{stats.userTypeDistribution.brand}</p>
                      <p className="text-xs text-gray-500">
                        {Math.round((stats.userTypeDistribution.brand / stats.totalUsers) * 100)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                      <span className="text-sm font-medium">Admins</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{stats.userTypeDistribution.admin}</p>
                      <p className="text-xs text-gray-500">
                        {Math.round((stats.userTypeDistribution.admin / stats.totalUsers) * 100)}%
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Core Values Analytics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Core Values Popularity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.coreValueAnalytics.slice(0, 5).map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-sm font-medium">{item.value}</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-20 bg-gray-200 rounded-full h-2 mr-3">
                          <div 
                            className="bg-primary h-2 rounded-full" 
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-bold min-w-[3rem] text-right">
                          {item.count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Top Communities */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top Communities
              </CardTitle>
              <CardDescription>
                Most active communities by member count
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Community
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Members
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Core Values
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {stats.topCommunities.map((community, index) => (
                      <tr key={community.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                              {index + 1}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-white">
                                {community.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white font-medium">
                            {community.memberCount}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {community.actionsCount}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-1">
                            {community.coreValues.slice(0, 2).map((value, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {value.replace('_', ' ')}
                              </Badge>
                            ))}
                            {community.coreValues.length > 2 && (
                              <Badge variant="outline" className="text-xs">
                                +{community.coreValues.length - 2}
                              </Badge>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminPlatformAnalytics;

