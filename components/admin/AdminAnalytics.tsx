'use client'

import { useState } from 'react'
import {
  UsersIcon,
  BuildingOffice2Icon,
  CurrencyDollarIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'

interface AnalyticsData {
  overview: {
    totalUsers: number
    totalCommunities: number
    totalBrands: number
    totalAdmins: number
    totalNeeds: number
    totalFundingGoal: number
    totalFundingRaised: number
  }
  growth: {
    users: Array<{ period: string; count: number }>
    communities: Array<{ period: string; count: number }>
  }
  distribution: {
    userTypes: Array<{ type: string; count: number; percentage: number }>
    communityNeeds: Array<{ status: string; count: number; percentage: number }>
  }
}

interface AdminAnalyticsProps {
  data: AnalyticsData
}

export default function AdminAnalytics({ data }: AdminAnalyticsProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('month')

  const fundingProgress = data.overview.totalFundingGoal > 0 
    ? (data.overview.totalFundingRaised / data.overview.totalFundingGoal) * 100 
    : 0

  return (
    <div className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-card p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Total Users</p>
              <p className="text-2xl font-bold text-high-contrast">
                {data.overview.totalUsers.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-600" />
                <span className="text-xs text-green-600">Growing</span>
              </div>
            </div>
            <UsersIcon className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Communities</p>
              <p className="text-2xl font-bold text-high-contrast">
                {data.overview.totalCommunities}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-600" />
                <span className="text-xs text-green-600">Active</span>
              </div>
            </div>
            <UsersIcon className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Verified Brands</p>
              <p className="text-2xl font-bold text-high-contrast">
                {data.overview.totalBrands}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <ArrowTrendingUpIcon className="h-4 w-4 text-green-600" />
                <span className="text-xs text-green-600">Verified</span>
              </div>
            </div>
            <BuildingOffice2Icon className="h-8 w-8 text-primary" />
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-medium-contrast">Funding Raised</p>
              <p className="text-2xl font-bold text-high-contrast">
                ${data.overview.totalFundingRaised.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-medium-contrast">
                  {fundingProgress.toFixed(1)}% of goal
                </span>
              </div>
            </div>
            <CurrencyDollarIcon className="h-8 w-8 text-primary" />
          </div>
        </div>
      </div>

      {/* Rest of component will be added in the next part */}
      <div className="bg-card p-6 rounded-lg border">
        <h3 className="text-lg font-semibold text-high-contrast">Platform Analytics Dashboard</h3>
        <p className="text-medium-contrast mt-2">
          Comprehensive analytics and insights coming soon...
        </p>
      </div>
    </div>
  )
}