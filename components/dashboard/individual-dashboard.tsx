'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { MapPin, Users, Award, Calendar, TrendingUp, Activity } from 'lucide-react'

interface IndividualDashboardProps {
  user: any
}

export default function IndividualDashboard({ user }: IndividualDashboardProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const quickActions = [
    { icon: MapPin, label: 'Find Locations', action: () => router.push('/locations') },
    { icon: Users, label: 'Join Community', action: () => router.push('/communities') },
    { icon: Award, label: 'Certifications', action: () => router.push('/certifications') },
    { icon: Calendar, label: 'Events', action: () => router.push('/events') },
  ]

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Individual Dashboard</h1>
            <p className="text-gray-400 mt-2">
              Welcome back, {user.user_metadata?.first_name || user.email}!
            </p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Sign Out
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Locations Visited</p>
                <p className="text-2xl font-bold text-white">12</p>
              </div>
              <MapPin className="h-8 w-8 text-teal-400" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Communities</p>
                <p className="text-2xl font-bold text-white">3</p>
              </div>
              <Users className="h-8 w-8 text-teal-400" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Certifications</p>
                <p className="text-2xl font-bold text-white">5</p>
              </div>
              <Award className="h-8 w-8 text-teal-400" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-400">Impact Score</p>
                <p className="text-2xl font-bold text-white">847</p>
              </div>
              <TrendingUp className="h-8 w-8 text-teal-400" />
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
                className="h-auto p-6 flex flex-col items-center space-y-2"
                onClick={action.action}
              >
                <action.icon className="h-8 w-8 text-teal-400" />
                <span className="text-sm">{action.label}</span>
              </Button>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <Activity className="h-5 w-5 text-teal-400" />
              <div>
                <p className="text-white">Visited Green Garden Cafe</p>
                <p className="text-sm text-gray-400">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Award className="h-5 w-5 text-teal-400" />
              <div>
                <p className="text-white">Earned Sustainability Badge</p>
                <p className="text-sm text-gray-400">1 day ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Users className="h-5 w-5 text-teal-400" />
              <div>
                <p className="text-white">Joined Local Eco Community</p>
                <p className="text-sm text-gray-400">3 days ago</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
