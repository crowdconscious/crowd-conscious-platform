'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ensureUserProfileClient, getCurrentUserProfileClient } from '@/lib/supabase/auth-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { User, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'

export default function TestProfileCreation() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<any>(null)
  const { toast } = useToast()
  const supabase = createClient()

  const runProfileTest = async () => {
    setLoading(true)
    setResults(null)

    try {
      console.log('🧪 Starting profile creation test...')
      
      // Step 1: Get current auth user
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        throw new Error('User not authenticated')
      }

      console.log('✅ User authenticated:', user.id)

      // Step 2: Test ensureUserProfileClient
      console.log('🔍 Testing ensureUserProfileClient...')
      const { profile: ensuredProfile, error: ensureError } = await ensureUserProfileClient(user)
      
      if (ensureError) {
        throw new Error(`ensureUserProfileClient failed: ${ensureError}`)
      }

      console.log('✅ ensureUserProfileClient success:', ensuredProfile?.id)

      // Step 3: Test getCurrentUserProfileClient
      console.log('🔍 Testing getCurrentUserProfileClient...')
      const { profile: currentProfile, error: currentError } = await getCurrentUserProfileClient()
      
      if (currentError) {
        throw new Error(`getCurrentUserProfileClient failed: ${currentError}`)
      }

      console.log('✅ getCurrentUserProfileClient success:', currentProfile?.id)

      // Step 4: Verify profile data
      const profileVerified = ensuredProfile?.id === currentProfile?.id

      setResults({
        success: true,
        authUser: {
          id: user.id,
          email: user.email,
          userMetadata: user.user_metadata
        },
        ensuredProfile,
        currentProfile,
        profileVerified,
        timestamp: new Date().toISOString()
      })

      toast({
        title: "Profile Test Successful",
        description: "All profile operations completed successfully!",
        variant: "default",
      })

    } catch (error: any) {
      console.error('❌ Profile test failed:', error)
      
      setResults({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      })

      toast({
        title: "Profile Test Failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Profile Creation Test
        </CardTitle>
        <CardDescription>
          Test the profile creation and retrieval flow to debug authentication issues.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={runProfileTest} 
          disabled={loading}
          className="w-full"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Run Profile Test
        </Button>

        {results && (
          <div className="space-y-4 mt-6">
            <div className="flex items-center gap-2">
              {results.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="font-medium">
                Test {results.success ? 'Passed' : 'Failed'}
              </span>
              <Badge variant={results.success ? 'default' : 'destructive'}>
                {results.timestamp}
              </Badge>
            </div>

            {results.success ? (
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm text-gray-600">Auth User</h4>
                  <div className="bg-gray-50 p-3 rounded text-sm">
                    <div><strong>ID:</strong> {results.authUser.id}</div>
                    <div><strong>Email:</strong> {results.authUser.email}</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm text-gray-600">Profile Data</h4>
                  <div className="bg-gray-50 p-3 rounded text-sm">
                    <div><strong>Profile ID:</strong> {results.ensuredProfile?.id}</div>
                    <div><strong>User Type:</strong> {results.ensuredProfile?.user_type}</div>
                    <div><strong>Email:</strong> {results.ensuredProfile?.email}</div>
                    <div><strong>Verified Match:</strong> {results.profileVerified ? '✅' : '❌'}</div>
                  </div>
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
