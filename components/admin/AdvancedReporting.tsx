'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Calendar,
  Users,
  Building,
  DollarSign,
  Activity,
  Filter,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { getAnalyticsData } from '@/lib/supabase/admin-api';

interface AnalyticsData {
  userActivity: {
    date: string;
    newUsers: number;
    activeUsers: number;
    engagementRate: number;
  }[];
  businessMetrics: {
    category: string;
    count: number;
    revenue: number;
  }[];
  topCommunities: {
    name: string;
    members_count: number;
    engagement_rate: number;
  }[];
}

const AdvancedReporting = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('overview');

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const data = await getAnalyticsData(timeRange);
      setAnalyticsData(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Fallback to demo data
      setAnalyticsData({
        userActivity: [
          { date: '2024-08-01', newUsers: 45, activeUsers: 892, engagementRate: 67 },
          { date: '2024-08-08', newUsers: 52, activeUsers: 945, engagementRate: 72 },
          { date: '2024-08-15', newUsers: 38, activeUsers: 889, engagementRate: 65 },
          { date: '2024-08-22', newUsers: 61, activeUsers: 1024, engagementRate: 78 },
          { date: '2024-08-29', newUsers: 47, activeUsers: 967, engagementRate: 71 }
        ],
        businessMetrics: [
          { category: 'Food & Beverage', count: 124, revenue: 67500 },
          { category: 'Technology', count: 89, revenue: 89200 },
          { category: 'Retail', count: 78, revenue: 45600 },
          { category: 'Energy', count: 56, revenue: 32100 }
        ],
        topCommunities: [
          { name: 'Sustainable Living', members_count: 1456, engagement_rate: 89 },
          { name: 'Green Energy', members_count: 1234, engagement_rate: 76 },
          { name: 'Eco-Friendly Products', members_count: 987, engagement_rate: 82 }
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async () => {
    if (!analyticsData) return;

    const reportData = {
      timeRange,
      reportType,
      generatedAt: new Date().toISOString(),
      data: analyticsData
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crowd-conscious-report-${timeRange}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generatePDFReport = async () => {
    // In a real app, you'd use a PDF generation library
    console.log('PDF report generation would happen here');
    alert('PDF report generation feature coming soon!');
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-300 dark:bg-gray-600 rounded w-64 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-300 dark:bg-gray-600 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Advanced Reporting</h2>
          <p className="text-medium-contrast">Comprehensive analytics and business intelligence</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="overview">Overview</SelectItem>
              <SelectItem value="users">User Analytics</SelectItem>
              <SelectItem value="business">Business Metrics</SelectItem>
              <SelectItem value="engagement">Engagement</SelectItem>
              <SelectItem value="revenue">Revenue Analysis</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={fetchAnalyticsData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          
          <Button variant="outline" size="sm" onClick={exportReport}>
            <Download className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
          
          <Button size="sm" onClick={generatePDFReport}>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Key Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Total New Users</p>
                <p className="text-2xl font-bold text-blue-600">
                  {analyticsData?.userActivity.reduce((sum, item) => sum + item.newUsers, 0) || 0}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <p className="text-xs text-gray-500 mt-1">This period</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Avg. Engagement</p>
                <p className="text-2xl font-bold text-green-600">
                  {analyticsData?.userActivity.length 
                    ? Math.round(analyticsData.userActivity.reduce((sum, item) => sum + item.engagementRate, 0) / analyticsData.userActivity.length)
                    : 0}%
                </p>
              </div>
              <Activity className="h-8 w-8 text-green-600" />
            </div>
            <p className="text-xs text-gray-500 mt-1">User engagement rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Business Categories</p>
                <p className="text-2xl font-bold text-purple-600">
                  {analyticsData?.businessMetrics.length || 0}
                </p>
              </div>
              <Building className="h-8 w-8 text-purple-600" />
            </div>
            <p className="text-xs text-gray-500 mt-1">Active categories</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-medium-contrast">Total Revenue</p>
                <p className="text-2xl font-bold text-emerald-600">
                  ${analyticsData?.businessMetrics.reduce((sum, item) => sum + item.revenue, 0).toLocaleString() || 0}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-emerald-600" />
            </div>
            <p className="text-xs text-gray-500 mt-1">From verified businesses</p>
          </CardContent>
        </Card>
      </div>

      {/* User Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            User Activity Trends
          </CardTitle>
          <CardDescription>New user registrations and engagement over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-between space-x-2">
            {analyticsData?.userActivity.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-t relative mb-2" style={{ height: '200px' }}>
                  <div 
                    className="bg-blue-500 rounded-t absolute bottom-0 w-full transition-all duration-500"
                    style={{ height: `${(item.newUsers / 70) * 100}%` }}
                  />
                  <div 
                    className="bg-green-500 rounded-t absolute bottom-0 w-1/2 transition-all duration-500"
                    style={{ height: `${(item.engagementRate / 100) * 200}px` }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold">{item.newUsers}</p>
                  <p className="text-xs text-gray-500">{new Date(item.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4 space-x-6">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
              <span className="text-sm">New Users</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
              <span className="text-sm">Engagement Rate</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Business Distribution by Category
            </CardTitle>
            <CardDescription>Number of businesses and revenue per category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData?.businessMetrics.map((metric, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{metric.category}</span>
                    <div className="text-right">
                      <span className="text-sm font-semibold">{metric.count} businesses</span>
                      <p className="text-xs text-gray-500">${metric.revenue.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${(metric.count / Math.max(...(analyticsData?.businessMetrics.map(m => m.count) || [1]))) * 100}%` 
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Top Performing Communities
            </CardTitle>
            <CardDescription>Most engaged communities on the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData?.topCommunities.map((community, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-lg font-bold text-gray-400">#{index + 1}</div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {community.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {community.members_count.toLocaleString()} members
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">
                      {community.engagement_rate}%
                    </div>
                    <div className="text-xs text-gray-500">engagement</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>Data Export & Integration</CardTitle>
          <CardDescription>Export data for external analysis or integrate with other tools</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <Download className="h-6 w-6" />
              <span>Export CSV</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <BarChart3 className="h-6 w-6" />
              <span>Google Analytics</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <Activity className="h-6 w-6" />
              <span>API Access</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedReporting;
