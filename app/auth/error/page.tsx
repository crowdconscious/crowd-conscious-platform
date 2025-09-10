'use client'

import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCw, LogIn } from 'lucide-react'
import Link from 'next/link'

export default function AuthErrorPage() {
  const searchParams = useSearchParams()
  const message = searchParams.get('message')

  const getErrorDetails = (errorCode: string | null) => {
    switch (errorCode) {
      case 'profile_creation_failed':
        return {
          title: 'Profile Creation Failed',
          description: 'We couldn\'t create your user profile. This is required to use the platform.',
          suggestion: 'Please try logging out and signing up again, or contact support if the issue persists.'
        }
      case 'profile_check_failed':
        return {
          title: 'Profile Verification Failed',
          description: 'We couldn\'t verify your user profile.',
          suggestion: 'Please try logging in again or contact support.'
        }
      case 'profile_missing':
        return {
          title: 'Profile Missing',
          description: 'Your user profile is missing from our system.',
          suggestion: 'Please try signing up again or contact support.'
        }
      case 'profile_required':
        return {
          title: 'Profile Required',
          description: 'A user profile is required to create communities.',
          suggestion: 'Please complete your profile setup first.'
        }
      case 'auth_failed':
        return {
          title: 'Authentication Failed',
          description: 'We couldn\'t authenticate your account.',
          suggestion: 'Please try logging in again.'
        }
      default:
        return {
          title: 'Authentication Error',
          description: 'An unexpected error occurred during authentication.',
          suggestion: 'Please try again or contact support if the issue persists.'
        }
    }
  }

  const errorDetails = getErrorDetails(message)

  const handleRetry = () => {
    // Clear any cached auth state and redirect to login
    window.location.href = '/auth/login'
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <div className="space-y-4">
          <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900">
              {errorDetails.title}
            </h1>
            <p className="text-gray-600">
              {errorDetails.description}
            </p>
            <p className="text-sm text-gray-500">
              {errorDetails.suggestion}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <Button 
            onClick={handleRetry}
            className="w-full"
            variant="default"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          
          <Link href="/auth/login" className="block">
            <Button variant="outline" className="w-full">
              <LogIn className="w-4 h-4 mr-2" />
              Back to Login
            </Button>
          </Link>

          <Link href="/" className="block">
            <Button variant="ghost" className="w-full">
              Back to Home
            </Button>
          </Link>
        </div>

        {message && (
          <div className="text-xs text-gray-400 mt-4">
            Error code: {message}
          </div>
        )}
      </div>
    </div>
  )
}
