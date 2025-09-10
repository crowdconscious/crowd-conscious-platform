'use client'

import React from 'react'

export default function SponsorsPanel({ communityId, isMember }: { communityId: string; isMember: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [items, setItems] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [brand, setBrand] = React.useState('')
  const [amount, setAmount] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/communities/${communityId}/sponsors`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to load sponsors')
      setItems(data?.sponsors || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load sponsors')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { load() }, [communityId])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900">Sponsors</h3>
        <button className={`btn ${isMember ? 'btn-primary' : 'btn-outline'}`} onClick={() => isMember && setOpen(true)} disabled={!isMember}>Add Sponsor</button>
      </div>

      {error && <div className="card p-3 mb-4 text-sm text-red-600">{error}</div>}
      {loading ? (
        <div className="text-sm text-high-contrast">Loading…</div>
      ) : items.length === 0 ? (
        <div className="text-center p-8 text-high-contrast">No sponsors yet</div>
      ) : (
        <div className="space-y-2">
          {items.map((s) => (
            <div key={s.id} className="card p-4 flex items-center justify-between">
              <div className="font-medium text-gray-900">{s.brand_name}</div>
              <div className="text-sm text-high-contrast">{s.currency || 'USD'} {Number(s.contribution).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setOpen(false)}>
          <div className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-4">Add Sponsor</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Brand Name</label>
                <input className="input w-full" placeholder="Acme Corp" value={brand} onChange={(e) => setBrand(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Contribution (USD/MXN)</label>
                <input className="input w-full" placeholder="1000" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary" disabled={!brand.trim() || !amount || saving} onClick={async () => {
                setSaving(true)
                try {
                  const res = await fetch(`/api/communities/${communityId}/sponsors`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ brand_name: brand, contribution: Number(amount), currency: 'USD' })
                  })
                  if (!res.ok) throw new Error('Save failed')
                  setOpen(false)
                  setBrand('')
                  setAmount('')
                  await load()
                } finally {
                  setSaving(false)
                }
              }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


