'use client'

import React from 'react'

type Member = {
  id?: string
  user_id: string
  email?: string
  display_name?: string
  role: 'founder' | 'admin' | 'validator' | 'member'
  voting_power: number
  contributions_count: number
  joined_at: string
  users?: {
    display_name: string
    email: string
  }
}

type UserRole = {
  role: 'founder' | 'admin' | 'validator' | 'member'
  voting_power: number
}

const roleColors = {
  founder: 'bg-purple-600 text-white',
  admin: 'bg-orange-600 text-white', 
  validator: 'bg-blue-600 text-white',
  member: 'bg-gray-600 text-white'
}

const roleDescriptions = {
  founder: 'Can manage all community settings and members',
  admin: 'Can manage members and approve actions',
  validator: 'Can validate community actions and proposals',
  member: 'Can participate in community activities'
}

export default function CommunityMembersPanel({ 
  communityId, 
  userRole 
}: { 
  communityId: string
  userRole: UserRole | null
}) {
  const [members, setMembers] = React.useState<Member[]>([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const canManageRoles = userRole?.role === 'founder' || userRole?.role === 'admin'

  async function loadMembers() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/communities/${communityId}/members`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Failed to load members')
      setMembers(data?.members || [])
    } catch (e: any) {
      setError(e?.message || 'Failed to load members')
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => { loadMembers() }, [communityId])

  async function updateMemberRole(memberId: string, newRole: string) {
    if (!canManageRoles) return
    try {
      const votingPower = newRole === 'founder' ? 5 : newRole === 'admin' ? 3 : newRole === 'validator' ? 2 : 1
      const res = await fetch(`/api/communities/${communityId}/members`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, newRole, newVotingPower: votingPower })
      })
      if (!res.ok) throw new Error('Failed to update role')
      loadMembers()
    } catch (e: any) {
      setError(e?.message || 'Failed to update role')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-high-contrast">Members</h3>
        <div className="text-sm text-high-contrast">
          {members.length} member{members.length !== 1 ? 's' : ''}
        </div>
      </div>

      {error && <div className="card p-3 mb-4 text-sm text-red-600">{error}</div>}

      {loading ? (
        <div className="text-sm text-high-contrast">Loading…</div>
      ) : members.length === 0 ? (
        <div className="text-center p-8 text-high-contrast">No members yet</div>
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <div key={member.id || member.user_id} className="card p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center text-white font-medium">
                    {(member.display_name || member.users?.display_name || 'U')[0]?.toUpperCase() || 'U'}
                  </div>
                  
                  {/* Member info */}
                  <div>
                    <div className="font-medium text-high-contrast">
                      {member.display_name || member.users?.display_name || 'Community Member'}
                    </div>
                    <div className="text-sm text-high-contrast">
                      {member.email || member.users?.email || 'No email'}
                    </div>
                    <div className="text-xs text-medium-contrast mt-1">
                      Joined {new Date(member.joined_at).toLocaleDateString()} • 
                      {member.contributions_count} contribution{member.contributions_count !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>

                {/* Role and actions */}
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${roleColors[member.role]}`}>
                      {member.role}
                    </div>
                    <div className="text-xs text-medium-contrast mt-1">
                      {member.voting_power} vote{member.voting_power !== 1 ? 's' : ''}
                    </div>
                  </div>

                  {canManageRoles && member.role !== 'founder' && (
                    <select
                      value={member.role}
                      onChange={(e) => updateMemberRole(member.id || member.user_id, e.target.value)}
                      className="input text-xs"
                      title={roleDescriptions[member.role]}
                    >
                      <option value="member">Member</option>
                      <option value="validator">Validator</option>
                      <option value="admin">Admin</option>
                      {userRole?.role === 'founder' && (
                        <option value="founder">Founder</option>
                      )}
                    </select>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Role legend */}
      <div className="mt-6 card p-4">
        <h4 className="text-sm font-medium text-high-contrast mb-3">Community Roles</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {Object.entries(roleDescriptions).map(([role, description]) => (
            <div key={role} className="flex items-center gap-2">
              <span className={`px-2 py-1 rounded font-medium ${roleColors[role as keyof typeof roleColors]}`}>
                {role}
              </span>
              <span className="text-medium-contrast">{description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
