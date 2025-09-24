import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendWelcomeEmail } from '@/services/sendgrid'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    console.log('User authenticated:', user.id)

    // Parse request body
    const body = await request.json()
    const { 
      name, 
      description, 
      core_values, 
      membership_type = 'open',
      location_address,
      location_coordinates,
      max_members 
    } = body

    // Validate required fields
    if (!name || !description || !core_values || core_values.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description, and core_values are required' },
        { status: 400 }
      )
    }

    // Ensure at least 3 core values (database constraint)
    let finalCoreValues = [...core_values]
    if (finalCoreValues.length < 3) {
      const defaultValues = ['sustainability', 'community', 'innovation']
      for (const defaultValue of defaultValues) {
        if (!finalCoreValues.includes(defaultValue) && finalCoreValues.length < 3) {
          finalCoreValues.push(defaultValue)
        }
      }
    }

    console.log('Creating community for user:', user.id, 'with data:', {
      name,
      description,
      core_values: finalCoreValues,
      creator_id: user.id
    })

    // Handle location coordinates - we'll use a raw SQL insert for PostGIS
    let locationPoint = null
    if (location_coordinates?.latitude && location_coordinates?.longitude) {
      console.log('📍 Processing location coordinates:', location_coordinates)
      locationPoint = location_coordinates
    }

    // Create community with minimal schema (matching latest migrations)
    const communityData: any = {
      name,
      description,
      creator_id: user.id, // Use auth user ID directly
      core_values: finalCoreValues,
      member_count: 1,
      is_active: true
    }

    // Add location data if provided
    if (location_address) {
      communityData.location_address = location_address
    }

    // Only add fields that exist in the current schema
    if (max_members && parseInt(max_members) > 0) {
      communityData.max_members = parseInt(max_members)
    }

    const { data: community, error: createError } = await supabase
      .from('communities')
      .insert(communityData)
      .select('*')
      .single()

    if (createError) {
      console.error('Community creation error:', createError)
      return NextResponse.json(
        { error: `Failed to create community: ${createError.message}` },
        { status: 500 }
      )
    }

    if (!community) {
      return NextResponse.json(
        { error: 'Community was not created' },
        { status: 500 }
      )
    }

    console.log('Community created successfully:', community.id)

    // Update with location coordinates using PostGIS if provided
    if (locationPoint) {
      console.log('📍 Updating community with location coordinates...')
      const { error: coordsError } = await supabase.rpc('update_community_location', {
        community_id: community.id,
        latitude: locationPoint.latitude,
        longitude: locationPoint.longitude
      })
      
      if (coordsError) {
        console.warn('⚠️ Could not set location coordinates:', coordsError)
        // Don't fail the whole operation for this
      } else {
        console.log('✅ Location coordinates set successfully')
      }
    }

    // Add creator as community member/admin
    const { error: memberError } = await supabase
      .from('community_stakeholders')
      .insert({
        community_id: community.id,
        user_id: user.id, // Use auth user ID
        role: 'admin',
        voting_power: 5
      })

    if (memberError) {
      console.warn('Warning: Could not add creator as member:', memberError)
      // Don't fail the whole operation for this
    }

    // Send welcome email to community creator
    try {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('email, full_name')
        .eq('id', user.id)
        .single()
      
      if (profileData?.email) {
        await sendWelcomeEmail(
          profileData.email,
          profileData.full_name || 'Community Creator',
          'individual'
        )
        console.log('✅ Welcome email sent to community creator')
      }
    } catch (emailError) {
      console.warn('⚠️ Failed to send welcome email:', emailError)
      // Don't fail community creation if email fails
    }

    return NextResponse.json({
      success: true,
      community: {
        id: community.id,
        name: community.name,
        description: community.description,
        core_values: community.core_values,
        created_at: community.created_at
      }
    })

  } catch (error: any) {
    console.error('Unexpected error creating community:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET endpoint to list communities
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { data: communities, error } = await supabase
      .from('communities')
      .select(`
        id,
        name,
        description,
        core_values,
        member_count,
        is_active,
        image_url,
        logo_url,
        created_at,
        creator_id
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ communities })

  } catch (error: any) {
    console.error('Error fetching communities:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
