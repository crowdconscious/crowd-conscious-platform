import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Get community members with roles
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data: members, error } = await supabase
    .from('community_stakeholders')
    .select(`
      user_id, role, voting_power, joined_at
    `)
    .eq('community_id', id)
    .eq('is_active', true)
    .order('joined_at', { ascending: true })

  if (error) {
    console.error('GET /members error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Format member data with simplified structure
  const formattedMembers = (members || []).map(m => ({
    user_id: m.user_id,
    role: m.role,
    voting_power: m.voting_power,
    joined_at: m.joined_at,
    users: {
      display_name: 'Community Member',
      email: 'member@community.com'
    }
  }))

  return NextResponse.json({ members: formattedMembers })
}

// Update member role (admin/founder only)
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const { memberId, newRole, newVotingPower } = await request.json()
  if (!memberId || !newRole) {
    return NextResponse.json({ error: 'Missing memberId or newRole' }, { status: 400 })
  }

  // Check if current user is admin or founder
  const { data: currentMember } = await supabase
    .from('community_stakeholders')
    .select('role')
    .eq('community_id', id)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single()

  if (!currentMember || !['admin', 'founder'].includes(currentMember.role)) {
    return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
  }

  // Update member role
  const updateData: any = { role: newRole }
  if (newVotingPower !== undefined) {
    updateData.voting_power = newVotingPower
  }

  const { error } = await supabase
    .from('community_stakeholders')
    .update(updateData)
    .eq('id', memberId)
    .eq('community_id', id)

  if (error) {
    console.error('PATCH /members error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
