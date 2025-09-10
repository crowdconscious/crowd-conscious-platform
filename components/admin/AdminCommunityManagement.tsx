'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  UsersIcon,
  CheckCircleIcon,
  XMarkIcon,
  TrashIcon,
  EyeIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'

interface Community {
  id: string
  name: string
  description?: string
  created_at: string
  member_count: number
  core_values?: string[]
  profiles?: {
    full_name: string
    id: string
  }
}

interface DeletionRequest {
  id: string
  community_id: string
  community_name: string
  requester_name: string
  reason: string
  requested_at: string
  status: string
}

interface AdminCommunityManagementProps {
  communities: Community[]
  deletionRequests: DeletionRequest[]
}

export default function AdminCommunityManagement({
  communities: initialCommunities,
  deletionRequests: initialDeletionRequests
}: AdminCommunityManagementProps) {
  const [communities, setCommunities] = useState(initialCommunities)
  const [deletionRequests, setDeletionRequests] = useState(initialDeletionRequests)
  const [selectedTab, setSelectedTab] = useState<'communities' | 'deletions'>('communities')
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const handleVerifyCommunity = async (communityId: string) => {
    setIsLoading(true)
    try {
      // In a real implementation, you would add an 'is_verified' column
      // For now, we'll just show a success message
      console.log('Verifying community:', communityId)
      
      // Update local state
      setCommunities(prev => 
        prev.map(c => 
          c.id === communityId 
            ? { ...c, is_verified: true } 
            : c
        )
      )
      
      alert('Community verified successfully!')
    } catch (error) {
      console.error('Error verifying community:', error)
      alert('Error verifying community')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteCommunity = async (communityId: string) => {
    if (!confirm('Are you sure you want to delete this community? This action cannot be undone.')) {
      return
    }

    setIsLoading(true)
    try {
      // Delete community members first
      const { error: membersError } = await supabase
        .from('community_members')
        .delete()
        .eq('community_id', communityId)

      if (membersError) throw membersError

      // Delete community needs
      const { error: needsError } = await supabase
        .from('community_needs')
        .delete()
        .eq('community_id', communityId)

      if (needsError) throw needsError

      // Delete community
      const { error: communityError } = await supabase
        .from('communities')
        .delete()
        .eq('id', communityId)

      if (communityError) throw communityError

      // Update local state
      setCommunities(prev => prev.filter(c => c.id !== communityId))
      
      alert('Community deleted successfully!')
    } catch (error) {
      console.error('Error deleting community:', error)
      alert('Error deleting community. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveDeletion = async (requestId: string, communityId: string) => {
    if (!confirm('Approve this community deletion request?')) {
      return
    }

    await handleDeleteCommunity(communityId)
    
    // Remove from deletion requests
    setDeletionRequests(prev => prev.filter(r => r.id !== requestId))
  }

  const handleRejectDeletion = async (requestId: string) => {
    setDeletionRequests(prev => 
      prev.map(r => 
        r.id === requestId 
          ? { ...r, status: 'rejected' }
          : r
      )
    )
    alert('Deletion request rejected.')
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setSelectedTab('communities')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              selectedTab === 'communities'
                ? 'border-primary text-primary'
                : 'border-transparent text-medium-contrast hover:text-high-contrast hover:border-border'
            }`}
          >
            All Communities ({communities.length})
          </button>
          <button
            onClick={() => setSelectedTab('deletions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              selectedTab === 'deletions'
                ? 'border-primary text-primary'
                : 'border-transparent text-medium-contrast hover:text-high-contrast hover:border-border'
            }`}
          >
            Deletion Requests ({deletionRequests.filter(r => r.status === 'pending').length})
          </button>
        </nav>
      </div>

      {/* Communities Tab */}
      {selectedTab === 'communities' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-high-contrast">Communities</h2>
            <div className="text-sm text-medium-contrast">
              Total: {communities.length} communities
            </div>
          </div>

          <div className="grid gap-4">
            {communities.map((community) => (
              <div key={community.id} className="bg-card p-6 rounded-lg border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-high-contrast">
                        {community.name}
                      </h3>
                      <div className="flex items-center gap-1 text-sm text-medium-contrast">
                        <UsersIcon className="h-4 w-4" />
                        {community.member_count} members
                      </div>
                    </div>
                    
                    {community.description && (
                      <p className="text-medium-contrast mb-3 text-sm">
                        {community.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-sm text-medium-contrast">
                      <span>
                        Created by: {community.profiles?.full_name || 'Unknown'}
                      </span>
                      <span>
                        Created: {new Date(community.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {community.core_values && community.core_values.length > 0 && (
                      <div className="mt-3 flex gap-2 flex-wrap">
                        {community.core_values.slice(0, 3).map((value) => (
                          <span 
                            key={value} 
                            className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                          >
                            {value.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => setSelectedCommunity(community)}
                      className="p-2 text-medium-contrast hover:text-high-contrast border border-border rounded-md hover:bg-muted"
                      title="View details"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleVerifyCommunity(community.id)}
                      disabled={isLoading}
                      className="p-2 text-green-600 hover:text-green-700 border border-green-200 rounded-md hover:bg-green-50 disabled:opacity-50"
                      title="Verify community"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => handleDeleteCommunity(community.id)}
                      disabled={isLoading}
                      className="p-2 text-red-600 hover:text-red-700 border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-50"
                      title="Delete community"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {communities.length === 0 && (
              <div className="text-center py-12 text-medium-contrast">
                <UsersIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No communities found.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Deletion Requests Tab */}
      {selectedTab === 'deletions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-high-contrast">Deletion Requests</h2>
            <div className="text-sm text-medium-contrast">
              Pending: {deletionRequests.filter(r => r.status === 'pending').length}
            </div>
          </div>

          <div className="grid gap-4">
            {deletionRequests.map((request) => (
              <div key={request.id} className="bg-card p-6 rounded-lg border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-high-contrast">
                        {request.community_name}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        request.status === 'pending' 
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                      }`}>
                        {request.status.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-medium-contrast mb-3 text-sm">
                      <strong>Reason:</strong> {request.reason}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-medium-contrast">
                      <span>
                        Requested by: {request.requester_name}
                      </span>
                      <span>
                        Date: {new Date(request.requested_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {request.status === 'pending' && (
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => handleApproveDeletion(request.id, request.community_id)}
                        disabled={isLoading}
                        className="flex items-center gap-1 px-3 py-1 text-green-600 hover:text-green-700 border border-green-200 rounded-md hover:bg-green-50 disabled:opacity-50"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        Approve
                      </button>
                      
                      <button
                        onClick={() => handleRejectDeletion(request.id)}
                        disabled={isLoading}
                        className="flex items-center gap-1 px-3 py-1 text-red-600 hover:text-red-700 border border-red-200 rounded-md hover:bg-red-50 disabled:opacity-50"
                      >
                        <XMarkIcon className="h-4 w-4" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {deletionRequests.length === 0 && (
              <div className="text-center py-12 text-medium-contrast">
                <ExclamationTriangleIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No deletion requests found.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Community Details Modal */}
      {selectedCommunity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-high-contrast">
                  Community Details
                </h3>
                <button
                  onClick={() => setSelectedCommunity(null)}
                  className="p-2 text-medium-contrast hover:text-high-contrast"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="font-medium text-high-contrast">Name</label>
                  <p className="text-medium-contrast">{selectedCommunity.name}</p>
                </div>

                {selectedCommunity.description && (
                  <div>
                    <label className="font-medium text-high-contrast">Description</label>
                    <p className="text-medium-contrast">{selectedCommunity.description}</p>
                  </div>
                )}

                <div>
                  <label className="font-medium text-high-contrast">Creator</label>
                  <p className="text-medium-contrast">
                    {selectedCommunity.profiles?.full_name || 'Unknown'}
                  </p>
                </div>

                <div>
                  <label className="font-medium text-high-contrast">Members</label>
                  <p className="text-medium-contrast">{selectedCommunity.member_count}</p>
                </div>

                <div>
                  <label className="font-medium text-high-contrast">Created</label>
                  <p className="text-medium-contrast">
                    {new Date(selectedCommunity.created_at).toLocaleString()}
                  </p>
                </div>

                {selectedCommunity.core_values && selectedCommunity.core_values.length > 0 && (
                  <div>
                    <label className="font-medium text-high-contrast">Core Values</label>
                    <div className="flex gap-2 flex-wrap mt-1">
                      {selectedCommunity.core_values.map((value) => (
                        <span 
                          key={value} 
                          className="text-sm px-3 py-1 bg-primary/10 text-primary rounded-full"
                        >
                          {value.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t">
                <button
                  onClick={() => {
                    handleVerifyCommunity(selectedCommunity.id)
                    setSelectedCommunity(null)
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  <CheckCircleIcon className="h-4 w-4" />
                  Verify Community
                </button>
                
                <button
                  onClick={() => {
                    handleDeleteCommunity(selectedCommunity.id)
                    setSelectedCommunity(null)
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  <TrashIcon className="h-4 w-4" />
                  Delete Community
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}