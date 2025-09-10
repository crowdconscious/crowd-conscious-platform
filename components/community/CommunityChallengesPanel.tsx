'use client'

import React from 'react'
import CreateChallengeModal from '@/components/community/CreateChallengeModal'

type Challenge = {
  id: string
  title: string
  deadline: string | null
}

export default function CommunityChallengesPanel({ communityId, isMember }: { communityId: string; isMember: boolean }) {
  const [items, setItems] = React.useState<Challenge[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/communities/${communityId}/challenges`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to load challenges')
      setItems(data?.challenges || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load challenges')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { load() }, [communityId])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Challenges</h3>
        <button className={`btn ${isMember ? 'btn-primary' : 'btn-outline'}`} onClick={() => isMember && setOpen(true)} disabled={!isMember}>Create Challenge</button>
      </div>
      {error && <div className="card p-3 mb-4 text-sm text-red-600">{error}</div>}
      {loading ? (
        <div className="text-sm text-high-contrast">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-center p-8 text-high-contrast">No challenges yet</div>
      ) : (
        <div className="space-y-2">
          {items.map((ch) => (
            <div key={ch.id} className="card p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-gray-900">{ch.title}</div>
                <div className="text-xs text-gray-500 mt-1">{ch.deadline ? `Deadline: ${new Date(ch.deadline).toLocaleDateString()}` : 'No deadline'}</div>
              </div>
              <button className="btn btn-outline" onClick={async () => {
                if (!confirm('Delete this challenge?')) return
                const res = await fetch(`/api/communities/${communityId}/challenges/${ch.id}`, { method: 'DELETE' })
                if (res.ok) load()
              }}>Delete</button>
            </div>
          ))}
        </div>
      )}

      <CreateChallengeModal open={open} onClose={() => { setOpen(false); load() }} communityId={communityId} />
    </div>
  )
}


