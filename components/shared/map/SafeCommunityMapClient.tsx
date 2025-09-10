'use client'

import React from 'react'
import dynamic from 'next/dynamic'

// Dynamically import with error handling
const CommunityMapClient = dynamic(
  () => import('./CommunityMapClient'),
  {
    loading: () => (
      <div className="w-full h-96 bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Loading Map...</h3>
          <div className="animate-pulse text-gray-500">Please wait</div>
        </div>
      </div>
    ),
    ssr: false,
    // Add error boundary
    fallback: (
      <div className="w-full h-96 bg-red-50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-red-700 mb-2">Map Error</h3>
          <p className="text-red-500">Unable to load map component</p>
        </div>
      </div>
    )
  }
)

interface SafeCommunityMapClientProps {
  user: any
  userType: string
}

export default function SafeCommunityMapClient({ user, userType }: SafeCommunityMapClientProps) {
  const [hasError, setHasError] = React.useState(false)

  React.useEffect(() => {
    // Error boundary for client-side errors
    const handleError = (error: ErrorEvent) => {
      console.error('Map component error:', error)
      setHasError(true)
    }

    window.addEventListener('error', handleError)
    return () => window.removeEventListener('error', handleError)
  }, [])

  if (hasError) {
    return (
      <div className="w-full h-96 bg-red-50 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-red-700 mb-2">Map Error</h3>
          <p className="text-red-500">Component failed to load</p>
          <button 
            onClick={() => setHasError(false)}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return <CommunityMapClient user={user} userType={userType} />
}


