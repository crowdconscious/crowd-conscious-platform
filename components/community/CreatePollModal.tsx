'use client'

import React from 'react'

export default function CreatePollModal({ open, onClose, communityId }: { open: boolean; onClose: () => void; communityId: string }) {
  const [question, setQuestion] = React.useState('')
  const [options, setOptions] = React.useState<string[]>(['', ''])
  const [saving, setSaving] = React.useState(false)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={onClose}>
      <div className="card w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-4">Create Poll</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Question</label>
            <input className="input w-full" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What's your question?" />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Options</label>
            <div className="space-y-2">
              {options.map((opt, idx) => (
                <input key={idx} className="input w-full" value={opt} onChange={(e) => setOptions(options.map((o, i) => (i === idx ? e.target.value : o)))} placeholder={`Option ${idx + 1}`} />
              ))}
              <div className="flex gap-2">
                <button className="btn btn-outline" onClick={() => setOptions([...options, ''])}>Add option</button>
                <button className="btn btn-outline" onClick={() => setOptions(options.slice(0, -1))} disabled={options.length <= 2}>Remove</button>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={async () => {
              setSaving(true)
              try {
                const res = await fetch(`/api/communities/${communityId}/polls`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ question, options: options.filter(o => o.trim() !== '') }),
                })
                if (!res.ok) throw new Error('Save failed')
              } finally {
                setSaving(false)
                onClose()
              }
            }}
            disabled={saving || !question.trim()}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}


