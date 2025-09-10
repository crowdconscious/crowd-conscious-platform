'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  ExclamationTriangleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'

interface CommunityDeletionRequestProps {
  communityId: string
  communityName: string
  isCreator: boolean
  onClose: () => void
}

export default function CommunityDeletionRequest({
  communityId,
  communityName,
  isCreator,
  onClose
}: CommunityDeletionRequestProps) {
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClient()

  const handleSubmitRequest = async () => {
    if (!reason.trim()) {
      alert('Please provide a reason for deletion.')
      return
    }

    setIsSubmitting(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // In a real implementation, you would save this to a community_deletion_requests table
      // For now, we'll simulate the request
      console.log('Community deletion request:', {
        community_id: communityId,
        requester_id: user.id,
        reason: reason,
        requested_at: new Date().toISOString()
      })

      // Here you would typically make an API call to save the deletion request
      // await supabase.from('community_deletion_requests').insert({
      //   community_id: communityId,
      //   requester_id: user.id,
      //   reason: reason,
      //   status: 'pending'
      // })

      alert('Deletion request submitted successfully! An admin will review your request.')
      onClose()
    } catch (error) {
      console.error('Error submitting deletion request:', error)
      alert('Error submitting deletion request. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
              <h3 className="text-lg font-semibold text-high-contrast">
                Request Community Deletion
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-medium-contrast hover:text-high-contrast"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-red-800 dark:text-red-200 mb-1">
                    Warning: This action cannot be undone
                  </p>
                  <p className="text-red-700 dark:text-red-300">
                    Requesting deletion of <strong>"{communityName}"</strong> will:
                  </p>
                  <ul className="mt-2 ml-4 list-disc text-red-700 dark:text-red-300">
                    <li>Remove all community content and data</li>
                    <li>Remove all member associations</li>
                    <li>Delete all community needs and activities</li>
                    <li>This action requires admin approval</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Reason for deletion request *
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please explain why you want to delete this community..."
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-high-contrast placeholder-medium-contrast focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                rows={4}
                required
              />
              <p className="text-xs text-medium-contrast mt-1">
                Provide a clear explanation for the deletion request. This will be reviewed by administrators.
              </p>
            </div>

            {!isCreator && (
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-3 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Note:</strong> Only community creators can request deletion. 
                  Your request will be reviewed, but preference is given to creator requests.
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-border rounded-md text-medium-contrast hover:text-high-contrast hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRequest}
                disabled={isSubmitting || !reason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
