'use client';

import React, { useState, useEffect } from 'react';
import { 
  HeartIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UsersIcon,
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

type SponsorshipRequest = {
  id: string;
  community_id: string;
  need_id: string;
  brand_user_id: string;
  sponsor_name: string;
  sponsor_email: string;
  message: string | null;
  proposed_amount: number;
  platform_commission: number;
  net_amount: number;
  currency: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'expired';
  review_deadline: string;
  community_votes_approve: number;
  community_votes_reject: number;
  votes_required: number;
  approved_by: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  rejected_by: string | null;
  rejected_at: string | null;
  created_at: string;
  updated_at: string;
  need_title: string;
  need_description: string;
  need_funding_goal: number;
  need_current_funding: number;
  brand_full_name: string;
  brand_avatar_url: string | null;
};

interface SponsorshipRequestsTabProps {
  communityId: string;
  userRole?: string;
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300',
  under_review: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300',
  approved: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300',
  rejected: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300',
  expired: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300'
};

export default function SponsorshipRequestsTab({ communityId, userRole }: SponsorshipRequestsTabProps) {
  const [requests, setRequests] = useState<SponsorshipRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchRequests = async () => {
    try {
      const response = await fetch(`/api/communities/${communityId}/sponsorship-requests`);
      const data = await response.json();
      
      if (!response.ok) {
        // Check if it's a table doesn't exist error
        if (data.error && (
          data.error.includes('does not exist') || 
          data.error.includes('relation') || 
          data.error.includes('sponsorship_requests')
        )) {
          console.log('Sponsorship requests table not yet created, showing setup message');
          setError('setup_required');
          return;
        }
        throw new Error(data.error || 'Failed to fetch requests');
      }
      
      setRequests(data.requests);
    } catch (error: any) {
      console.error('Error fetching sponsorship requests:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    
    // Set up polling for real-time updates
    const interval = setInterval(fetchRequests, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, [communityId]);

  const handleVote = async (requestId: string, voteType: 'approve' | 'reject') => {
    setActionLoading(requestId);
    try {
      const response = await fetch(`/api/communities/${communityId}/sponsorship-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vote',
          request_id: requestId,
          vote_type: voteType
        })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Failed to vote');
      }

      // Refresh requests to show updated vote counts
      await fetchRequests();
    } catch (error: any) {
      console.error('Error voting:', error);
      alert(error.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleLeaderAction = async (requestId: string, action: 'approve' | 'reject', rejectionReason?: string) => {
    setActionLoading(requestId);
    try {
      const response = await fetch(`/api/communities/${communityId}/sponsorship-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          request_id: requestId,
          rejection_reason: rejectionReason
        })
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || `Failed to ${action} request`);
      }

      // Refresh requests
      await fetchRequests();
    } catch (error: any) {
      console.error(`Error ${action}ing request:`, error);
      alert(error.message);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-3 text-medium-contrast">Loading sponsorship requests...</span>
      </div>
    );
  }

  if (error === 'setup_required') {
    return (
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-8">
        <div className="text-center">
          <ClockIcon className="h-16 w-16 text-blue-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-blue-800 dark:text-blue-400 mb-2">Sponsorship System Setup Required</h3>
          <p className="text-blue-700 dark:text-blue-300 mb-6">
            The sponsorship request system needs to be set up in your database. This is a one-time setup process.
          </p>
          <div className="bg-blue-100 dark:bg-blue-800 rounded-lg p-4 text-left">
            <p className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2">Admin Setup Instructions:</p>
            <ol className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>1. Go to your Supabase Dashboard → SQL Editor</li>
              <li>2. Run the migration file: <code className="bg-blue-200 dark:bg-blue-700 px-1 rounded">supabase/migrations/20250911000000_create_sponsorship_requests.sql</code></li>
              <li>3. Refresh this page to start receiving sponsorship requests</li>
            </ol>
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 btn btn-primary"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <XCircleIcon className="h-6 w-6 text-red-500" />
          <div>
            <h3 className="font-semibold text-red-800 dark:text-red-400">Error Loading Requests</h3>
            <p className="text-red-700 dark:text-red-300 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="text-center py-12">
        <HeartIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-high-contrast mb-2">No Sponsorship Requests</h3>
        <p className="text-medium-contrast">
          When brands submit sponsorship requests for your community needs, they'll appear here for review.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-high-contrast">Sponsorship Requests</h3>
        <div className="text-sm text-medium-contrast">
          {requests.length} request{requests.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="space-y-4">
        {requests.map((request) => (
          <div key={request.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    {request.brand_avatar_url ? (
                      <img 
                        src={request.brand_avatar_url} 
                        alt={request.sponsor_name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <HeartIcon className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-high-contrast text-lg">{request.sponsor_name}</h4>
                    <p className="text-medium-contrast">{request.sponsor_email}</p>
                    <p className="text-sm text-medium-contrast mt-1">
                      Wants to sponsor: <span className="font-medium text-high-contrast">{request.need_title}</span>
                    </p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium border ${statusColors[request.status]}`}>
                  {request.status.charAt(0).toUpperCase() + request.status.slice(1).replace('_', ' ')}
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Financial Details */}
                <div className="space-y-3">
                  <h5 className="font-semibold text-high-contrast flex items-center gap-2">
                    <CurrencyDollarIcon className="h-5 w-5" />
                    Financial Details
                  </h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-medium-contrast">Proposed Amount:</span>
                      <span className="font-semibold text-high-contrast">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: request.currency
                        }).format(request.proposed_amount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-medium-contrast">Platform Fee (15%):</span>
                      <span className="text-medium-contrast">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: request.currency
                        }).format(request.platform_commission)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2">
                      <span className="text-medium-contrast">Community Receives:</span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: request.currency
                        }).format(request.net_amount)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Community Review */}
                <div className="space-y-3">
                  <h5 className="font-semibold text-high-contrast flex items-center gap-2">
                    <UsersIcon className="h-5 w-5" />
                    Community Review
                  </h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-medium-contrast">Approve Votes:</span>
                      <span className="text-green-600 dark:text-green-400 font-semibold">
                        {request.community_votes_approve} / {request.votes_required}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-medium-contrast">Reject Votes:</span>
                      <span className="text-red-600 dark:text-red-400 font-semibold">
                        {request.community_votes_reject} / {request.votes_required}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-medium-contrast">Deadline:</span>
                      <span className="text-medium-contrast">
                        {new Date(request.review_deadline).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Message */}
              {request.message && (
                <div className="mb-6">
                  <h5 className="font-semibold text-high-contrast flex items-center gap-2 mb-3">
                    <ChatBubbleLeftRightIcon className="h-5 w-5" />
                    Message from Brand
                  </h5>
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <p className="text-medium-contrast">{request.message}</p>
                  </div>
                </div>
              )}

              {/* Actions */}
              {request.status === 'pending' || request.status === 'under_review' ? (
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Community Member Voting */}
                  <div className="flex gap-2 flex-1">
                    <button
                      onClick={() => handleVote(request.id, 'approve')}
                      disabled={actionLoading === request.id}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                      Vote Approve
                    </button>
                    <button
                      onClick={() => handleVote(request.id, 'reject')}
                      disabled={actionLoading === request.id}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <XCircleIcon className="h-4 w-4" />
                      Vote Reject
                    </button>
                  </div>

                  {/* Leader Actions */}
                  {(userRole === 'founder' || userRole === 'admin') && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleLeaderAction(request.id, 'approve')}
                        disabled={actionLoading === request.id}
                        className="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                        Leader Approve
                      </button>
                      <button
                        onClick={() => {
                          const reason = prompt('Rejection reason (optional):');
                          if (reason !== null) {
                            handleLeaderAction(request.id, 'reject', reason);
                          }
                        }}
                        disabled={actionLoading === request.id}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <XCircleIcon className="h-4 w-4" />
                        Leader Reject
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  {request.status === 'approved' && (
                    <div className="text-green-600 dark:text-green-400 flex items-center justify-center gap-2">
                      <CheckCircleIcon className="h-5 w-5" />
                      Request approved! Payment processing will begin.
                    </div>
                  )}
                  {request.status === 'rejected' && (
                    <div className="text-red-600 dark:text-red-400">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <XCircleIcon className="h-5 w-5" />
                        Request rejected
                      </div>
                      {request.rejection_reason && (
                        <p className="text-sm">Reason: {request.rejection_reason}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Metadata */}
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-xs text-medium-contrast flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <CalendarDaysIcon className="h-4 w-4" />
                  Submitted {new Date(request.created_at).toLocaleDateString()}
                </div>
                {actionLoading === request.id && (
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 border border-gray-300 border-t-primary rounded-full animate-spin"></div>
                    Processing...
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
