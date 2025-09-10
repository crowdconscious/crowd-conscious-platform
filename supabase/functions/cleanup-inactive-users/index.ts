
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    console.log('Starting inactive user cleanup...')

    // Calculate the date 30 days ago
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Find users who haven't been active in 30 days
    // We'll check the auth.users table for last_sign_in_at
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
    
    if (authError) {
      console.error('Error fetching auth users:', authError)
      throw authError
    }

    const inactiveUserIds: string[] = []
    
    // Filter users who haven't signed in for 30+ days
    authUsers.users.forEach(user => {
      const lastSignIn = user.last_sign_in_at ? new Date(user.last_sign_in_at) : new Date(user.created_at)
      
      if (lastSignIn < thirtyDaysAgo) {
        inactiveUserIds.push(user.id)
      }
    })

    console.log(`Found ${inactiveUserIds.length} inactive users to soft delete`)

    if (inactiveUserIds.length > 0) {
      // Soft delete inactive users by updating their profiles
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .in('id', inactiveUserIds)
        .is('deleted_at', null) // Only update users not already soft deleted

      if (updateError) {
        console.error('Error soft deleting inactive users:', updateError)
        throw updateError
      }

      console.log(`Successfully soft deleted ${inactiveUserIds.length} inactive users`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        deletedCount: inactiveUserIds.length,
        message: `Cleanup completed: ${inactiveUserIds.length} inactive users soft deleted`
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error in cleanup function:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        },
        status: 500 
      }
    )
  }
})
