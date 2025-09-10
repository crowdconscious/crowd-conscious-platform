'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Building, Users, TrendingUp, Award, BarChart3, Target, Star, Activity, DollarSign, Heart } from 'lucide-react'

interface BrandDashboardProps {
  user: any
}

export default function BrandDashboard({ user }: BrandDashboardProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const quickActions = [
    { icon: Heart, label: 'Sponsor Actions', action: () => router.push('/sponsorships'), color: 'text-red-400' },
    { icon: Award, label: 'Certifications', action: () => router.push('/sponsorships'), color: 'text-purple-400' },
    { icon: BarChart3, label: 'Impact Analytics', action: () => router.push('/sponsorships'), color: 'text-blue-400' },
    { icon: Building, label: 'Business Profile', action: () => router.push('/sponsorships'), color: 'text-green-400' },
  ]

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Brand Dashboard</h1>
            <p className="text-gray-400 mt-2">
              Welcome back, {user.user_metadata?.company_name || user.user_metadata?.first_name || user.email}!
            </p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Sign Out
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 glass-effect border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Total Sponsored</p>
                <p className="text-2xl font-bold text-green-400">$12,500</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
          </Card>
          
          <Card className="p-6 glass-effect border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Active Sponsorships</p>
                <p className="text-2xl font-bold text-blue-400">3</p>
              </div>
              <Heart className="h-8 w-8 text-red-400" />
            </div>
          </Card>
          
          <Card className="p-6 glass-effect border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Certifications</p>
                <p className="text-2xl font-bold text-purple-400">2</p>
              </div>
              <Award className="h-8 w-8 text-purple-400" />
            </div>
          </Card>
          
          <Card className="p-6 glass-effect border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Impact Score</p>
                <p className="text-2xl font-bold text-teal-400">4.8</p>
              </div>
              <Star className="h-8 w-8 text-teal-400" />
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="p-6 mb-8">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto p-6 flex flex-col items-center space-y-2 glass-effect border border-white/10 hover:border-white/20"
                onClick={action.action}
              >
                <action.icon className={`h-8 w-8 ${action.color}`} />
                <span className="text-sm">{action.label}</span>
              </Button>
            ))}
          </div>
        </Card>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 glass-effect border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4">Sponsorship Impact</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Communities Reached</span>
                <span className="text-white font-semibold">12</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">People Impacted</span>
                <span className="text-white font-semibold">2,847</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">CO2 Reduced</span>
                <span className="text-white font-semibold">15.6 tons</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Brand Trust Score</span>
                <span className="text-white font-semibold">4.8★</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 glass-effect border border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Award className="h-5 w-5 text-purple-400" />
                <div>
                  <p className="text-white">Conscious Business certification approved</p>
                  <p className="text-sm text-gray-400">3 hours ago</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Heart className="h-5 w-5 text-red-400" />
                <div>
                  <p className="text-white">Beach cleanup sponsorship completed</p>
                  <p className="text-sm text-gray-400">1 day ago</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-green-400" />
                <div>
                  <p className="text-white">Impact metrics updated</p>
                  <p className="text-sm text-gray-400">2 days ago</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Call to Action */}
        <Card className="p-8 glass-effect border border-teal-500/30 bg-gradient-to-r from-teal-500/10 to-blue-500/10">
          <div className="text-center">
            <Heart className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">Ready to Make More Impact?</h3>
            <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
              Discover new community actions to sponsor, build stronger brand trust, and become a certified conscious business.
            </p>
            <Button 
              onClick={() => router.push('/sponsorships')}
              className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 text-lg"
            >
              Browse Sponsorship Opportunities
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
