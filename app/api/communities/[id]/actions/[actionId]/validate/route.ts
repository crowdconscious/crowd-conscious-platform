import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Validate/Vote on a community action
export async function POST(
  request: Request, 
  { params }: { params: Promise<{ id: string; actionId: string }> }
) {
  const { id: communityId, actionId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user is community stakeholder with validation rights
  const { data: stakeholder } = await supabase
    .from('community_stakeholders')
    .select('role, voting_power')
    .eq('community_id', communityId)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single()

  if (!stakeholder) {
    return NextResponse.json({ error: 'Must be a community member to validate actions' }, { status: 403 })
  }

  // Only certain roles can validate (admin, moderator, or members with voting power > 1)
  const canValidate = ['admin', 'moderator'].includes(stakeholder.role) || stakeholder.voting_power > 1
  if (!canValidate) {
    return NextResponse.json({ 
      error: 'Insufficient permissions to validate actions' 
    }, { status: 403 })
  }

  const { validation_vote, validation_comment } = await request.json()

  if (typeof validation_vote !== 'boolean') {
    return NextResponse.json({ 
      error: 'validation_vote must be true (approve) or false (reject)' 
    }, { status: 400 })
  }

  try {
    // Check if user already validated this action
    const { data: existingValidation } = await supabase
      .from('action_validations')
      .select('id')
      .eq('action_id', actionId)
      .eq('validator_user_id', user.id)
      .single()

    if (existingValidation) {
      return NextResponse.json({ error: 'You have already validated this action' }, { status: 400 })
    }

    // Insert validation
    const { error: insertError } = await supabase
      .from('action_validations')
      .insert({
        action_id: actionId,
        validator_user_id: user.id,
        community_id: communityId,
        validation_vote,
        validation_comment: validation_comment || null,
        validator_voting_power: stakeholder.voting_power
      })

    if (insertError) {
      console.error('Validation insert error:', insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    // Check if action now has enough validations to be approved
    const { data: action } = await supabase
      .from('actions')
      .select('current_validations, required_validations, status')
      .eq('id', actionId)
      .single()

    if (action && action.current_validations >= action.required_validations && action.status === 'proposed') {
      // Update action status to validated
      await supabase
        .from('actions')
        .update({ status: 'validated' })
        .eq('id', actionId)
    }

    return NextResponse.json({ 
      success: true,
      message: validation_vote ? 'Action approved' : 'Action rejected',
      current_validations: action?.current_validations || 0,
      required_validations: action?.required_validations || 3
    })

  } catch (error) {
    console.error('Action validation error:', error)
    return NextResponse.json({ error: 'Failed to process validation' }, { status: 500 })
  }
}


