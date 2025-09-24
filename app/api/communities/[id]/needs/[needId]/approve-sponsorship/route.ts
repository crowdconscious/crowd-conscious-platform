import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Approve/reject sponsorship (community admins only)
export async function POST(
  request: Request, 
  { params }: { params: Promise<{ id: string; needId: string }> }
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id, needId } = await params
  const { sponsorship_id, action, rejection_reason } = await request.json()

  if (!sponsorship_id || !action || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ 
      error: 'Missing or invalid fields: sponsorship_id, action (approve/reject)' 
    }, { status: 400 })
  }

  // Check if user is admin/founder of the community
  const { data: memberCheck, error: memberError } = await supabase
    .from('community_stakeholders')
    .select('role')
    .eq('community_id', id)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single()

  if (memberError || !memberCheck || !['founder', 'admin'].includes(memberCheck.role)) {
    return NextResponse.json({ 
      error: 'Only community founders and admins can approve sponsorships' 
    }, { status: 403 })
  }

  // Verify sponsorship exists and belongs to this need
  const { data: sponsorship, error: sponsorshipError } = await supabase
    .from('brand_sponsorships')
    .select('id, status, amount')
    .eq('id', sponsorship_id)
    .eq('need_id', needId)
    .single()

  if (sponsorshipError || !sponsorship) {
    return NextResponse.json({ error: 'Sponsorship not found' }, { status: 404 })
  }

  if (sponsorship.status !== 'pending') {
    return NextResponse.json({ 
      error: `Sponsorship is already ${sponsorship.status}` 
    }, { status: 400 })
  }

  const updateData: any = {
    status: action === 'approve' ? 'approved' : 'rejected',
    approved_by: user.id,
    approved_at: new Date().toISOString()
  }

  if (action === 'reject' && rejection_reason) {
    updateData.message = rejection_reason
  }

  const { error: updateError } = await supabase
    .from('brand_sponsorships')
    .update(updateData)
    .eq('id', sponsorship_id)

  if (updateError) {
    console.error('Sponsorship update error:', updateError)
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  return NextResponse.json({ 
    message: `Sponsorship ${action}d successfully`,
    action,
    amount: sponsorship.amount
  })
}
