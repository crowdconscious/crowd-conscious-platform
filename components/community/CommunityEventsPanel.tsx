'use client'

import React from 'react'
import CreateEventModal from '@/components/community/CreateEventModal'

type Event = {
  id: string
  title: string
  starts_at: string
  location: string | null
}

export default function CommunityEventsPanel({ communityId, isMember }: { communityId: string; isMember: boolean }) {
  const [items, setItems] = React.useState<Event[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/communities/${communityId}/events`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to load events')
      setItems(data?.events || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { load() }, [communityId])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Events</h3>
        <button className={`btn ${isMember ? 'btn-primary' : 'btn-outline'}`} onClick={() => isMember && setOpen(true)} disabled={!isMember}>Create Event</button>
      </div>
      {error && <div className="card p-3 mb-4 text-sm text-red-600">{error}</div>}
      {loading ? (
        <div className="text-sm text-high-contrast">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-center p-8 text-high-contrast">No events yet</div>
      ) : (
        <div className="space-y-2">
          {items.map((ev) => (
            <div key={ev.id} className="card p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-gray-900">{ev.title}</div>
                <div className="text-xs text-medium-contrast mt-1">{new Date(ev.starts_at).toLocaleString()} {ev.location ? `• ${ev.location}` : ''}</div>
              </div>
              <button className="btn btn-outline" onClick={async () => {
                if (!confirm('Delete this event?')) return
                const res = await fetch(`/api/communities/${communityId}/events/${ev.id}`, { method: 'DELETE' })
                if (res.ok) load()
              }}>Delete</button>
            </div>
          ))}
        </div>
      )}

      <CreateEventModal open={open} onClose={() => { setOpen(false); load() }} communityId={communityId} />
    </div>
  )
}


