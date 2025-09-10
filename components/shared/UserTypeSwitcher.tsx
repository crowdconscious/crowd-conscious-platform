'use client'

import React from 'react'

// Development component to switch between user types for testing
export default function UserTypeSwitcher() {
  const [currentType, setCurrentType] = React.useState<string>('individual')

  React.useEffect(() => {
    // Get current type from localStorage for persistence
    const saved = localStorage.getItem('dev_user_type')
    if (saved) setCurrentType(saved)
  }, [])

  const handleSwitch = (type: 'individual' | 'brand') => {
    localStorage.setItem('dev_user_type', type)
    setCurrentType(type)
    // Force a page reload to update the sidebar
    window.location.reload()
  }

  // Only show in development
  if (process.env.NODE_ENV !== 'development') return null

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg border p-2 min-w-[140px]">
      <div className="text-xs font-medium text-medium-contrast mb-2 whitespace-nowrap">
        Dev: User Type
      </div>
      <div className="flex flex-col gap-1 sm:flex-row sm:gap-2">
        <button
          className={`px-3 py-2 text-xs rounded font-medium min-h-[36px] transition-colors ${
            currentType === 'individual' 
              ? 'bg-teal-600 text-white shadow-sm' 
              : 'bg-gray-100 dark:bg-gray-700 dark:bg-gray-700 text-medium-contrast hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
          onClick={() => handleSwitch('individual')}
        >
          Individual
        </button>
        <button
          className={`px-3 py-2 text-xs rounded font-medium min-h-[36px] transition-colors ${
            currentType === 'brand' 
              ? 'bg-teal-600 text-white shadow-sm' 
              : 'bg-gray-100 dark:bg-gray-700 dark:bg-gray-700 text-medium-contrast hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
          onClick={() => handleSwitch('brand')}
        >
          Brand
        </button>
      </div>
    </div>
  )
}
