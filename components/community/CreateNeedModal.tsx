'use client'

import React from 'react'

const coreValueOptions = [
  { id: 'clean_air', name: 'Clean Air', description: 'Clean, breathable and healthy air for everyone' },
  { id: 'clean_water', name: 'Clean Water', description: 'Clean drinkable and conscious water supply for everyone' },
  { id: 'safe_cities', name: 'Safe Cities', description: 'Resilient, inclusive and safe cities for everyone' },
  { id: 'zero_waste', name: 'Zero Waste', description: 'Zero waste (approximations)' },
  { id: 'fair_trade', name: 'Fair Trade', description: 'Fair trade practices' }
]

export default function CreateNeedModal({ 
  open, 
  onClose, 
  communityId 
}: { 
  open: boolean
  onClose: () => void
  communityId: string 
}) {
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [fundingGoal, setFundingGoal] = React.useState('')
  const [currency, setCurrency] = React.useState('USD')
  const [coreValues, setCoreValues] = React.useState<string[]>([])
  const [urgencyLevel, setUrgencyLevel] = React.useState('medium')
  const [deadline, setDeadline] = React.useState('')
  const [locationSpecific, setLocationSpecific] = React.useState('')
  const [impactMetrics, setImpactMetrics] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  function resetForm() {
    setTitle('')
    setDescription('')
    setFundingGoal('')
    setCurrency('USD')
    setCoreValues([])
    setUrgencyLevel('medium')
    setDeadline('')
    setLocationSpecific('')
    setImpactMetrics('')
  }

  function toggleCoreValue(valueId: string) {
    setCoreValues(prev => 
      prev.includes(valueId) 
        ? prev.filter(v => v !== valueId)
        : [...prev, valueId]
    )
  }

  async function handleSubmit() {
    if (!title.trim() || !description.trim() || !fundingGoal || coreValues.length === 0) {
      alert('Please fill in all required fields (title, description, funding goal, and at least one core value)')
      return
    }

    setSaving(true)
    try {
      const metrics = impactMetrics.trim() 
        ? { description: impactMetrics.trim() }
        : {}

      const res = await fetch(`/api/communities/${communityId}/needs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          funding_goal: Number(fundingGoal),
          currency,
          core_values: coreValues,
          urgency_level: urgencyLevel,
          deadline: deadline || null,
          location_specific: locationSpecific.trim() || null,
          impact_metrics: metrics
        })
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || 'Failed to create need')
      }

      resetForm()
      onClose()
    } catch (e: any) {
      alert(e?.message || 'Failed to create need')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold mb-6">Create Community Need</h3>
        
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Title *
              </label>
              <input 
                className="input w-full" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Community Garden Water System"
                maxLength={100}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Description *
              </label>
              <textarea 
                className="input w-full" 
                rows={4} 
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what this funding will accomplish and why it's needed..."
                maxLength={500}
              />
              <div className="text-xs text-gray-500 mt-1">{description.length}/500 characters</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Funding Goal *
              </label>
              <input 
                type="number" 
                className="input w-full" 
                value={fundingGoal} 
                onChange={(e) => setFundingGoal(e.target.value)}
                placeholder="5000"
                min="1"
                step="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Currency
              </label>
              <select 
                className="input w-full" 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
              >
                <option value="USD">USD ($)</option>
                <option value="MXN">MXN ($)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Urgency Level
              </label>
              <select 
                className="input w-full" 
                value={urgencyLevel} 
                onChange={(e) => setUrgencyLevel(e.target.value)}
              >
                <option value="low">Low - Can wait months</option>
                <option value="medium">Medium - Needed soon</option>
                <option value="high">High - Urgent</option>
                <option value="critical">Critical - Emergency</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Deadline (Optional)
              </label>
              <input 
                type="date" 
                className="input w-full" 
                value={deadline} 
                onChange={(e) => setDeadline(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          {/* Core Values */}
          <div>
            <label className="block text-sm font-medium text-high-contrast mb-3">
              Core Values Addressed * (Select at least one)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {coreValueOptions.map((value) => (
                <label key={value.id} className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-800">
                  <input
                    type="checkbox"
                    checked={coreValues.includes(value.id)}
                    onChange={() => toggleCoreValue(value.id)}
                    className="mt-1"
                  />
                  <div>
                    <div className="font-medium text-sm">{value.name}</div>
                    <div className="text-xs text-medium-contrast">{value.description}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Optional Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Specific Location (Optional)
              </label>
              <input 
                className="input w-full" 
                value={locationSpecific} 
                onChange={(e) => setLocationSpecific(e.target.value)}
                placeholder="e.g., Downtown area, School district 5"
                maxLength={100}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Expected Impact (Optional)
              </label>
              <textarea 
                className="input w-full" 
                rows={3} 
                value={impactMetrics} 
                onChange={(e) => setImpactMetrics(e.target.value)}
                placeholder="Describe the expected outcomes and how success will be measured..."
                maxLength={300}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex justify-end gap-3">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button 
            className="btn btn-primary" 
            onClick={handleSubmit}
            disabled={saving || !title.trim() || !description.trim() || !fundingGoal || coreValues.length === 0}
          >
            {saving ? 'Creating…' : 'Create Need'}
          </button>
        </div>
      </div>
    </div>
  )
}
