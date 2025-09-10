'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User, Shield, AlertCircle, CheckCircle } from 'lucide-react'

export default function ProfileDebug() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<any>(null)
  const supabase = createClient()

  const checkProfileStatus = async () => {
    setLoading(true)
    setResults(null)

    try {
      // Get current auth user
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        setResults({
          success: false,
          error: 'Not authenticated',
          authUser: null
        })
        return
      }

      console.log('Auth user:', user.id)

      // Check profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      // Check platform_admins table
      const { data: adminStatus, error: adminError } = await supabase
        .from('platform_admins')
        .select('*')
        .eq('user_id', user.id)
        .single()

      setResults({
        success: true,
        authUser: {
          id: user.id,
          email: user.email,
          metadata: user.user_metadata
        },
        profile: profile || null,
        profileError: profileError?.message || null,
        adminStatus: adminStatus || null,
        adminError: adminError?.message || null,
        timestamp: new Date().toISOString()
      })

    } catch (error: any) {
      console.error('Profile check failed:', error)
      setResults({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      })
    } finally {
      setLoading(false)
    }
  }

  const createProfile = async () => {
    setLoading(true)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Admin User',
          user_type: 'admin'
        })
        .select('*')
        .single()

      if (error) throw error

      console.log('Profile created:', data)
      checkProfileStatus() // Refresh the status
      
    } catch (error: any) {
      console.error('Failed to create profile:', error)
      setResults(prev => ({ ...prev, createError: error.message }))
    } finally {
      setLoading(false)
    }
  }

  const makeAdmin = async () => {
    setLoading(true)
    
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Update profile to admin
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ user_type: 'admin' })
        .eq('id', user.id)

      if (updateError) throw updateError

      // Add to platform_admins if table exists
      const { error: adminError } = await supabase
        .from('platform_admins')
        .insert({ user_id: user.id })

      // Ignore conflict errors (user already admin)
      if (adminError && !adminError.message.includes('duplicate') && !adminError.message.includes('unique')) {
        console.warn('Platform admin insert error (might be expected):', adminError)
      }

      console.log('Admin status updated')
      checkProfileStatus() // Refresh the status
      
    } catch (error: any) {
      console.error('Failed to make admin:', error)
      setResults(prev => ({ ...prev, adminError: error.message }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Profile & Admin Status Debug
        </CardTitle>
        <CardDescription>
          Check and fix your profile and admin status in the database.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={checkProfileStatus} disabled={loading}>
            Check Status
          </Button>
          <Button onClick={createProfile} disabled={loading} variant="outline">
            Create Profile
          </Button>
          <Button onClick={makeAdmin} disabled={loading} variant="secondary">
            Make Admin
          </Button>
        </div>

        {results && (
          <div className="space-y-4 mt-6">
            <div className="flex items-center gap-2">
              {results.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="font-medium">
                Status Check {results.success ? 'Complete' : 'Failed'}
              </span>
              <Badge variant="outline">
                {results.timestamp}
              </Badge>
            </div>

            {results.success ? (
              <div className="space-y-4">
                <div className="bg-blue-50 p-4 rounded">
                  <h4 className="font-medium text-sm text-blue-800 mb-2">Auth User</h4>
                  <div className="text-sm space-y-1">
                    <div><strong>ID:</strong> {results.authUser.id}</div>
                    <div><strong>Email:</strong> {results.authUser.email}</div>
                  </div>
                </div>

                <div className={`p-4 rounded ${results.profile ? 'bg-green-50' : 'bg-red-50'}`}>
                  <h4 className={`font-medium text-sm mb-2 ${results.profile ? 'text-green-800' : 'text-red-800'}`}>
                    Profile in Database
                  </h4>
                  {results.profile ? (
                    <div className="text-sm space-y-1">
                      <div><strong>ID:</strong> {results.profile.id}</div>
                      <div><strong>Email:</strong> {results.profile.email}</div>
                      <div><strong>Name:</strong> {results.profile.full_name || 'N/A'}</div>
                      <div><strong>Type:</strong> <Badge variant={results.profile.user_type === 'admin' ? 'default' : 'secondary'}>{results.profile.user_type || 'N/A'}</Badge></div>
                    </div>
                  ) : (
                    <div className="text-sm text-red-700">
                      No profile found: {results.profileError}
                    </div>
                  )}
                </div>

                <div className={`p-4 rounded ${results.adminStatus ? 'bg-green-50' : 'bg-yellow-50'}`}>
                  <h4 className={`font-medium text-sm mb-2 ${results.adminStatus ? 'text-green-800' : 'text-yellow-800'}`}>
                    Platform Admin Status
                  </h4>
                  {results.adminStatus ? (
                    <div className="text-sm text-green-700">
                      ✅ You are a platform admin
                    </div>
                  ) : (
                    <div className="text-sm text-yellow-700">
                      ⚠️ Not in platform_admins table: {results.adminError || 'Not found'}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-red-50 p-3 rounded text-sm text-red-700">
                <strong>Error:</strong> {results.error}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
