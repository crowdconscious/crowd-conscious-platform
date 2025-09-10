'use client'

import React from 'react'

export default function CreateEventModal({ open, onClose, communityId }: { open: boolean; onClose: () => void; communityId: string }) {
  const [title, setTitle] = React.useState('')
  const [date, setDate] = React.useState('')
  const [location, setLocation] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onClose}>
      <div className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Create Event</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Title</label>
            <input className="input w-full" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Community meetup" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Date</label>
            <input type="datetime-local" className="input w-full" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Location</label>
            <input className="input w-full" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Address or link" />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={async () => {
              setSaving(true)
              try {
                const res = await fetch(`/api/communities/${communityId}/events`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ title, starts_at: date, location }),
                })
                if (!res.ok) throw new Error('Save failed')
              } finally {
                setSaving(false)
                onClose()
              }
            }}
            disabled={saving || !title.trim() || !date}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}


