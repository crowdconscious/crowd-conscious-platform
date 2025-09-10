'use client'

import React from 'react'

export default function JoinCommunityButton({ communityId, membershipType }: { communityId: string; membershipType: 'open' | 'application' | 'invite' }) {
  const [loading, setLoading] = React.useState(false)
  const [status, setStatus] = React.useState<'unknown'|'member'|'not_member'|'pending'>('unknown')
  const disabled = membershipType === 'invite'
  const label = membershipType === 'open' ? 'Join Community' : membershipType === 'application' ? 'Apply to Join' : 'Invite Only'

  React.useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await fetch(`/api/communities/membership-status?communityId=${encodeURIComponent(communityId)}`)
        const data = await res.json()
        if (!active) return
        if (res.ok) setStatus((data?.status as any) || 'not_member')
        else setStatus('not_member')
      } catch {
        if (active) setStatus('not_member')
      }
    })()
    return () => { active = false }
  }, [communityId])

  const handleJoin = async () => {
    if (disabled) return
    setLoading(true)
    try {
      const res = await fetch('/api/communities/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ communityId, membershipType })
      })
      const data = await res.json().catch(() => ({} as any))
      if (!res.ok) {
        alert(`Failed to join: ${data?.error || res.statusText}`)
        return
      }
      if ((data as any)?.alreadyMember) {
        setStatus('member')
        return
      }
      // Success path (open) or acknowledged application
      setStatus(membershipType === 'open' ? 'member' : 'pending')
    } catch {
      alert('Failed to join')
    } finally {
      setLoading(false)
    }
  }

  const handleLeave = async () => {
    if (!confirm('Leave this community?')) return
    setLoading(true)
    try {
      const res = await fetch('/api/communities/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ communityId })
      })
      const data = await res.json().catch(() => ({} as any))
      if (!res.ok) {
        alert(`Failed to leave: ${data?.error || res.statusText}`)
        return
      }
      setStatus('not_member')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'member') {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-teal-600 font-medium">Member</span>
        <button className="btn btn-outline" onClick={handleLeave} disabled={loading}>
          {loading ? '…' : 'Leave'}
        </button>
      </div>
    )
  }

  if (membershipType === 'application') {
    return <button className="btn btn-outline" disabled>Apply to Join (coming soon)</button>
  }

  return (
    <button className={`btn ${disabled ? 'btn-outline' : 'btn-primary'}`} onClick={handleJoin} disabled={disabled || loading}>
      {loading ? '…' : label}
    </button>
  )
}


