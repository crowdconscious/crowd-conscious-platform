import { createClient } from '@/lib/supabase/server'
import { ensureUserProfile } from '@/lib/supabase/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    
    // Exchange the code for a session
    const { data: sessionData, error: sessionError } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!sessionError && sessionData?.user) {
      console.log('✅ Auth callback: User authenticated:', sessionData.user.id)
      
      // Ensure user profile exists using the centralized function
      const { profile, error: profileError } = await ensureUserProfile(sessionData.user, true)
      
      if (profileError) {
        console.error('❌ Profile creation/check failed:', profileError)
        return NextResponse.redirect(`${origin}/auth/error?message=profile_creation_failed`)
      }
      
      if (!profile) {
        console.error('❌ No profile returned from ensureUserProfile')
        return NextResponse.redirect(`${origin}/auth/error?message=profile_missing`)
      }
      
      console.log('✅ User profile ready:', profile.id)

      // Successful authentication and profile handling
      return NextResponse.redirect(`${origin}${next}`)
    } else {
      console.error('❌ Auth callback error:', sessionError)
      return NextResponse.redirect(`${origin}/auth/error?message=auth_failed`)
    }
  }

  // No code provided, redirect to login
  return NextResponse.redirect(`${origin}/auth/login`)
}

