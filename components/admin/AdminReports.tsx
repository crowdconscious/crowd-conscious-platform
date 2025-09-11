'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  ArrowTrendingUpIcon, 
  UsersIcon, 
  BuildingOffice2Icon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  CalendarIcon,
  ArrowDownTrayIcon,
  EyeIcon
} from '@heroicons/react/24/outline'

interface ReportsData {
  userGrowth: Array<{created_at: string, user_type: string}>
  communityGrowth: Array<{created_at: string, member_count: number}>
  needsData: Array<{created_at: string, status: string, funding_goal: number, current_funding: number, urgency_level: string}>
  activeCommunities: Array<{id: string, name: string, member_count: number, created_at: string}>
  membershipData: Array<{joined_at: string, role: string, community_id: string}>
  communitiesBySize: Array<{member_count: number, created_at: string}>
  flaggedContent: Array<any>
  error: string | null
}

interface AdminReportsProps {
  reportsData: ReportsData
}

export default function AdminReports({ reportsData }: AdminReportsProps) {
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d')

  // Calculate growth metrics
  const calculateGrowthMetrics = () => {
    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000))
    const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000))

    // User growth
    const recentUsers = reportsData.userGrowth.filter(u => 
      new Date(u.created_at) >= sevenDaysAgo
    )
    const userGrowthRate = recentUsers.length

    // Community growth
    const recentCommunities = reportsData.communityGrowth.filter(c => 
      new Date(c.created_at) >= sevenDaysAgo
    )
    const communityGrowthRate = recentCommunities.length

    // Funding metrics
    const totalFundingGoals = reportsData.needsData.reduce((sum, need) => sum + need.funding_goal, 0)
    const totalCurrentFunding = reportsData.needsData.reduce((sum, need) => sum + need.current_funding, 0)
    const fundingRatio = totalFundingGoals > 0 ? (totalCurrentFunding / totalFundingGoals * 100) : 0

    return {
      userGrowthRate,
      communityGrowthRate,
      totalFundingGoals,
      totalCurrentFunding,
      fundingRatio
    }
  }

  const metrics = calculateGrowthMetrics()

  // Generate engagement insights
  const generateEngagementInsights = () => {
    const insights = []

    // Community size distribution
    const smallCommunities = reportsData.communitiesBySize.filter(c => c.member_count <= 5).length
    const mediumCommunities = reportsData.communitiesBySize.filter(c => c.member_count > 5 && c.member_count <= 20).length
    const largeCommunities = reportsData.communitiesBySize.filter(c => c.member_count > 20).length

    insights.push({
      title: 'Community Size Distribution',
      data: `Small (≤5): ${smallCommunities}, Medium (6-20): ${mediumCommunities}, Large (>20): ${largeCommunities}`,
      trend: 'neutral'
    })

    // Urgent needs
    const urgentNeeds = reportsData.needsData.filter(n => n.urgency_level === 'critical' || n.urgency_level === 'high').length
    if (urgentNeeds > 0) {
      insights.push({
        title: 'Urgent Community Needs',
        data: `${urgentNeeds} critical/high priority needs requiring attention`,
        trend: 'warning'
      })
    }

    // Active communities
    insights.push({
      title: 'Community Activity',
      data: `${reportsData.activeCommunities.length} communities with recent activity`,
      trend: reportsData.activeCommunities.length > 5 ? 'positive' : 'neutral'
    })

    return insights
  }

  const insights = generateEngagementInsights()

  const exportReport = () => {
    const reportData = {
      timestamp: new Date().toISOString(),
      metrics,
      insights,
      summary: {
        totalUsers: reportsData.userGrowth.length,
        totalCommunities: reportsData.communityGrowth.length,
        totalNeeds: reportsData.needsData.length,
        activeCommunities: reportsData.activeCommunities.length
      }
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `platform-report-${new Date().toISOString().split('T')[0]}.json`
    a.click()
  }

  if (reportsData.error) {
    return (
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="text-red-600 dark:text-red-400">Error Loading Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600 dark:text-red-400">{reportsData.error}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          <Button 
            variant={selectedTimeframe === '7d' ? 'default' : 'outline'}
            onClick={() => setSelectedTimeframe('7d')}
            size="sm"
          >
            7 Days
          </Button>
          <Button 
            variant={selectedTimeframe === '30d' ? 'default' : 'outline'}
            onClick={() => setSelectedTimeframe('30d')}
            size="sm"
          >
            30 Days
          </Button>
        </div>
        
        <Button onClick={exportReport} variant="outline" size="sm">
          <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Growth (7d)</CardTitle>
            <UsersIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.userGrowthRate}</div>
            <p className="text-xs text-muted-foreground">
              New users this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Community Growth (7d)</CardTitle>
            <BuildingOffice2Icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.communityGrowthRate}</div>
            <p className="text-xs text-muted-foreground">
              New communities this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Funding Progress</CardTitle>
            <ArrowTrendingUpIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.fundingRatio.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              ${metrics.totalCurrentFunding.toLocaleString()} / ${metrics.totalFundingGoals.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Communities</CardTitle>
            <ChartBarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportsData.activeCommunities.length}</div>
            <p className="text-xs text-muted-foreground">
              With recent activity
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <Tabs defaultValue="analytics" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="analytics">Platform Analytics</TabsTrigger>
          <TabsTrigger value="communities">Community Health</TabsTrigger>
          <TabsTrigger value="moderation">Content Moderation</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Growth Overview</CardTitle>
              <CardDescription>
                User and community growth trends over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">User Type Distribution</h4>
                  <div className="space-y-2">
                    {['individual', 'brand', 'admin'].map(type => {
                      const count = reportsData.userGrowth.filter(u => u.user_type === type).length
                      return (
                        <div key={type} className="flex justify-between items-center">
                          <span className="capitalize">{type}</span>
                          <Badge variant="secondary">{count}</Badge>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communities" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Community Health Report</CardTitle>
              <CardDescription>
                Active communities and engagement metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reportsData.activeCommunities.slice(0, 10).map(community => (
                  <div key={community.id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{community.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {community.member_count} members • Created {new Date(community.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      <EyeIcon className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="moderation" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Content Moderation</CardTitle>
              <CardDescription>
                Flagged content and moderation queue
              </CardDescription>
            </CardHeader>
            <CardContent>
              {reportsData.flaggedContent.length === 0 ? (
                <div className="text-center py-8">
                  <ExclamationTriangleIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No Flagged Content
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    All community content is currently clean. No moderation actions needed.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reportsData.flaggedContent.map((item, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <Badge variant="destructive" className="mb-2">Flagged</Badge>
                          <p className="text-sm">{item.content}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Reported by {item.reporter} • {item.reason}
                          </p>
                        </div>
                        <div className="space-x-2">
                          <Button variant="outline" size="sm">Review</Button>
                          <Button variant="destructive" size="sm">Remove</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Platform Insights</CardTitle>
              <CardDescription>
                AI-generated insights and recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {insights.map((insight, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium mb-1">{insight.title}</h4>
                        <p className="text-sm text-muted-foreground">{insight.data}</p>
                      </div>
                      <Badge 
                        variant={
                          insight.trend === 'positive' ? 'default' : 
                          insight.trend === 'warning' ? 'destructive' : 'secondary'
                        }
                      >
                        {insight.trend}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
