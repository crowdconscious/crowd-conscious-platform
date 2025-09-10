'use client'

import React from 'react'
import CreatePollModal from '@/components/community/CreatePollModal'

type Poll = {
  id: string
  question: string
  options?: string[]
  created_at: string
}

type UserRole = {
  role: 'founder' | 'admin' | 'validator' | 'member'
  voting_power: number
}

export default function CommunityPollsPanel({ communityId, isMember, userRole }: { communityId: string; isMember: boolean; userRole?: UserRole | null }) {
  const [items, setItems] = React.useState<Poll[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [open, setOpen] = React.useState(false)
  const [results, setResults] = React.useState<Record<string, Record<number, number>>>({})
  const [userVotes, setUserVotes] = React.useState<Record<string, number>>({})

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/communities/${communityId}/polls`, { cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to load polls')
      setItems(data?.polls || [])
      const res2 = await fetch(`/api/communities/${communityId}/polls/results`, { cache: 'no-store' })
      const data2 = await res2.json().catch(() => ({}))
      if (res2.ok) {
        setResults(data2?.results || {})
        setUserVotes(data2?.userVotes || {})
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to load polls')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { load() }, [communityId])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Polls</h3>
        <button className={`btn ${isMember ? 'btn-primary' : 'btn-outline'}`} onClick={() => isMember && setOpen(true)} disabled={!isMember}>Create Poll</button>
      </div>
      {error && <div className="card p-3 mb-4 text-sm text-red-600">{error}</div>}
      {loading ? (
        <div className="text-sm text-high-contrast">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-center p-8 text-high-contrast">No polls yet</div>
      ) : (
        <div className="space-y-2">
          {items.map((p) => (
            <div key={p.id} className="card p-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="font-medium text-gray-900">{p.question}</div>
                  <div className="text-xs text-gray-500 mt-1">{new Date(p.created_at).toLocaleString()}</div>
                </div>
                {(userRole?.role === 'founder' || userRole?.role === 'admin') && (
                  <button className="btn btn-outline" onClick={async () => {
                    if (!confirm('Delete this poll?')) return
                    const res = await fetch(`/api/communities/${communityId}/polls/${p.id}`, { method: 'DELETE' })
                    if (res.ok) load()
                  }}>Delete</button>
                )}
              </div>
              {Array.isArray(p.options) && p.options.length > 0 && (
                <div className="space-y-2">
                  {p.options.map((opt, idx) => {
                    const count = results[p.id]?.[idx] || 0
                    const total = Object.values(results[p.id] || {}).reduce((a, b) => a + b, 0)
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0
                    const isMine = userVotes[p.id] === idx
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center gap-2">
                          <button className={`btn ${isMember ? 'btn-primary' : 'btn-outline'}`} disabled={!isMember}
                            onClick={async () => {
                              const prevChoice = userVotes[p.id]
                              setUserVotes({ ...userVotes, [p.id]: idx })
                              setResults((prev) => {
                                const copy = { ...prev }
                                const pr = { ...(copy[p.id] || {}) }
                                if (typeof prevChoice === 'number') {
                                  pr[prevChoice] = Math.max(0, (pr[prevChoice] || 0) - 1)
                                }
                                pr[idx] = (pr[idx] || 0) + 1
                                copy[p.id] = pr
                                return copy
                              })

                              const res = await fetch(`/api/communities/${communityId}/polls/vote`, {
                                method: 'POST', headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ poll_id: p.id, option: idx })
                              })
                              if (!res.ok) {
                                setUserVotes((uv) => ({ ...uv, [p.id]: prevChoice }))
                                setResults((prev) => {
                                  const copy = { ...prev }
                                  const pr = { ...(copy[p.id] || {}) }
                                  pr[idx] = Math.max(0, (pr[idx] || 0) - 1)
                                  if (typeof prevChoice === 'number') {
                                    pr[prevChoice] = (pr[prevChoice] || 0) + 1
                                  }
                                  copy[p.id] = pr
                                  return copy
                                })
                              } else {
                                const payload = await res.json().catch(() => ({}))
                                if (payload?.counts) {
                                  setResults((prev) => ({ ...prev, [p.id]: payload.counts }))
                                }
                                if (typeof payload?.userChoice === 'number') {
                                  setUserVotes((uv) => ({ ...uv, [p.id]: payload.userChoice }))
                                }
                              }
                              // Optional: you can manually refresh later; avoid overriding optimistic counts immediately
                            }}>
                            {isMine ? 'Voted' : 'Vote'}
                          </button>
                          <div className="text-sm text-gray-800">{opt}</div>
                          <div className="text-xs text-medium-contrast">{count} votes</div>
                        </div>
                        <div className="h-2 w-full bg-gray-200 rounded">
                          <div className="h-2 bg-teal-500 rounded" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <CreatePollModal open={open} onClose={() => { setOpen(false); load() }} communityId={communityId} />
    </div>
  )
}


