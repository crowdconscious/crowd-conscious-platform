import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Get sponsorship requests for a community
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is a member of this community
    const { data: membership } = await supabase
      .from('community_stakeholders')
      .select('role')
      .eq('community_id', id)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .single();

    if (!membership) {
      return NextResponse.json({ error: 'Not a community member' }, { status: 403 });
    }

    // Fetch sponsorship requests using the view for better data
    const { data: requests, error } = await supabase
      .from('community_sponsorship_requests')
      .select(`
        id,
        community_id,
        need_id,
        brand_user_id,
        sponsor_name,
        sponsor_email,
        message,
        proposed_amount,
        platform_commission,
        net_amount,
        currency,
        status,
        review_deadline,
        community_votes_approve,
        community_votes_reject,
        votes_required,
        approved_by,
        approved_at,
        rejection_reason,
        rejected_by,
        rejected_at,
        created_at,
        updated_at,
        need_title,
        need_description,
        need_funding_goal,
        need_current_funding,
        brand_full_name,
        brand_avatar_url
      `)
      .eq('community_id', id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching sponsorship requests:', error);
      
      // Check if it's a table doesn't exist error
      if (error.message && (
        error.message.includes('does not exist') ||
        error.message.includes('relation') ||
        error.message.includes('sponsorship_requests')
      )) {
        return NextResponse.json({ 
          error: 'Sponsorship requests table does not exist. Please run the database migration.' 
        }, { status: 500 });
      }
      
      return NextResponse.json({ error: 'Failed to fetch sponsorship requests' }, { status: 500 });
    }

    return NextResponse.json({ requests: requests || [] });
    
  } catch (error) {
    console.error('Unexpected error in GET /sponsorship-requests:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Vote on a sponsorship request
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { request_id, vote_type, action } = await req.json();

    if (action === 'vote') {
      // Verify user is a member of this community
      const { data: membership } = await supabase
        .from('community_stakeholders')
        .select('role')
        .eq('community_id', id)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (!membership) {
        return NextResponse.json({ error: 'Not a community member' }, { status: 403 });
      }

      // Call the voting function
      const { data: result, error } = await supabase.rpc('vote_on_sponsorship_request', {
        request_id,
        vote_type
      });

      if (error) {
        console.error('Error voting on sponsorship request:', error);
        return NextResponse.json({ error: 'Failed to vote on request' }, { status: 500 });
      }

      return NextResponse.json(result);
    }

    if (action === 'approve' || action === 'reject') {
      // Check if user is community founder/admin
      const { data: membership } = await supabase
        .from('community_stakeholders')
        .select('role')
        .eq('community_id', id)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (!membership || !['founder', 'admin'].includes(membership.role)) {
        return NextResponse.json({ error: 'Only community leaders can approve/reject requests' }, { status: 403 });
      }

      const updateData: any = {
        status: action === 'approve' ? 'approved' : 'rejected',
        updated_at: new Date().toISOString()
      };

      if (action === 'approve') {
        updateData.approved_by = user.id;
        updateData.approved_at = new Date().toISOString();
      } else {
        updateData.rejected_by = user.id;
        updateData.rejected_at = new Date().toISOString();
        if (req.body && typeof req.body === 'object' && 'rejection_reason' in req.body) {
          updateData.rejection_reason = req.body.rejection_reason;
        }
      }

      const { data: updatedRequest, error } = await supabase
        .from('sponsorship_requests')
        .update(updateData)
        .eq('id', request_id)
        .eq('community_id', id)
        .select('*')
        .single();

      if (error) {
        console.error('Error updating sponsorship request:', error);
        return NextResponse.json({ error: 'Failed to update request' }, { status: 500 });
      }

      return NextResponse.json({ 
        success: true, 
        request: updatedRequest,
        message: `Sponsorship request ${action === 'approve' ? 'approved' : 'rejected'} successfully`
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    
  } catch (error) {
    console.error('Unexpected error in POST /sponsorship-requests:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
