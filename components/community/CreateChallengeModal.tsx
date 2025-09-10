'use client'

import React from 'react'

export default function CreateChallengeModal({ open, onClose, communityId }: { open: boolean; onClose: () => void; communityId: string }) {
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [deadline, setDeadline] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onClose}>
      <div className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Create Challenge</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Title</label>
            <input className="input w-full" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Neighborhood cleanup" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Description</label>
            <textarea className="input w-full" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the challenge" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Deadline</label>
            <input type="date" className="input w-full" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={async () => {
              setSaving(true)
              try {
                const res = await fetch(`/api/communities/${communityId}/challenges`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title, description, deadline }),
                })
                if (!res.ok) throw new Error('Save failed')
              } finally {
                setSaving(false)
                onClose()
              }
            }}
            disabled={saving || !title.trim()}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}


