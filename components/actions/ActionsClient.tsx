'use client'

import { useState } from 'react'
import { User } from '@supabase/supabase-js'
import ActionCard from './ActionCard'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Target, BarChart3 } from 'lucide-react'

interface Action {
  id: string
  title: string
  description: string
  type: 'event' | 'challenge' | 'poll'
  status: string
  community_id: string
  community_name: string
  core_values: string[]
  start_date?: string
  end_date?: string
  location?: string
  participants_count: number
  target_participants?: number
  poll_options?: Array<{ option: string; votes: number }>
  created_at: string
}

interface ActionsClientProps {
  actions: Action[]
  user: User
}

export default function ActionsClient({ actions, user }: ActionsClientProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'events' | 'challenges' | 'polls'>('all')

  const filterActions = (type?: string) => {
    if (!type || type === 'all') return actions
    return actions.filter(action => action.type === type)
  }

  const filteredActions = filterActions(activeTab === 'all' ? undefined : activeTab.slice(0, -1))

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'events': return <Calendar className="h-4 w-4" />
      case 'challenges': return <Target className="h-4 w-4" />
      case 'polls': return <BarChart3 className="h-4 w-4" />
      default: return null
    }
  }

  if (!actions || actions.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto max-w-md">
          <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No actions yet</h3>
          <p className="text-gray-400 mb-6">
            Be the first to create an action in your community and start making positive change!
          </p>
          <div className="flex gap-2 justify-center flex-wrap">
            <a
              href="/actions/create/event"
              className="btn btn-primary"
            >
              Create Event
            </a>
            <a
              href="/actions/create/challenge"
              className="btn btn-success"
            >
              Create Challenge
            </a>
            <a
              href="/actions/create/poll"
              className="btn btn-secondary"
            >
              Create Poll
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-gray-800 border border-gray-700">
          <TabsTrigger value="all" className="data-[state=active]:bg-gray-700 text-gray-300 data-[state=active]:text-white">
            All Actions
          </TabsTrigger>
          <TabsTrigger value="events" className="data-[state=active]:bg-gray-700 text-gray-300 data-[state=active]:text-white">
            <div className="flex items-center gap-2">
              {getTabIcon('events')}
              Events
            </div>
          </TabsTrigger>
          <TabsTrigger value="challenges" className="data-[state=active]:bg-gray-700 text-gray-300 data-[state=active]:text-white">
            <div className="flex items-center gap-2">
              {getTabIcon('challenges')}
              Challenges
            </div>
          </TabsTrigger>
          <TabsTrigger value="polls" className="data-[state=active]:bg-gray-700 text-gray-300 data-[state=active]:text-white">
            <div className="flex items-center gap-2">
              {getTabIcon('polls')}
              Polls
            </div>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {/* Actions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredActions.map((action) => (
              <ActionCard
                key={action.id}
                action={action}
                user={user}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
