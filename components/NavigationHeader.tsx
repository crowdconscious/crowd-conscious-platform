'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { User, LogOut, Home, Users, Settings, Building, Zap, MapPin } from 'lucide-react'

interface NavigationHeaderProps {
  user: any
}

export default function NavigationHeader({ user }: NavigationHeaderProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  const handleLogout = async () => {
    setLoading(true)
    await supabase.auth.signOut()
    router.push('/')
    setLoading(false)
  }

  const userType = user?.user_metadata?.user_type || 'individual'
  const displayName = user?.user_metadata?.company_name || 
    (user?.user_metadata?.first_name && user?.user_metadata?.last_name 
      ? `${user.user_metadata.first_name} ${user.user_metadata.last_name}`
      : user?.email?.split('@')[0])

  return (
    <div className="border-b border-gray-800 bg-black/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className="bg-black rounded-full flex items-center justify-center w-10 h-10 shadow-lg border border-gray-700 overflow-hidden">
              <img 
                src="/lovable-uploads/5cb9cf0a-38e3-4a79-a35d-e01a23a66bac.png" 
                alt="Crowd Conscious logo" 
                className="w-8 h-8 object-contain" 
              />
            </div>
            <span className="text-xl font-bold text-white">Crowd Conscious</span>
          </Link>

          {/* Navigation */}
          <div className="flex items-center space-x-4">
            <nav className="hidden md:flex items-center space-x-2">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800">
                  <Home className="h-4 w-4 mr-2" />
                  Dashboard
                </Button>
              </Link>
              
              <Link href="/communities">
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800">
                  <Users className="h-4 w-4 mr-2" />
                  Communities
                </Button>
              </Link>
              
              <Link href="/actions">
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800">
                  <Zap className="h-4 w-4 mr-2" />
                  Actions
                </Button>
              </Link>
              
              <Link href="/map">
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800">
                  <MapPin className="h-4 w-4 mr-2" />
                  Map
                </Button>
              </Link>

              {userType === 'brand' && (
                <Link href="/sponsorships">
                  <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800">
                    <Building className="h-4 w-4 mr-2" />
                    Sponsorships
                  </Button>
                </Link>
              )}

              <Link href="/settings">
                <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </Button>
              </Link>
            </nav>

            {/* User Menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden md:flex items-center space-x-2 text-gray-300">
                <User className="h-4 w-4" />
                <span className="text-sm">{displayName}</span>
              </div>
              
              <Button 
                onClick={handleLogout}
                disabled={loading}
                variant="ghost" 
                size="sm" 
                className="text-gray-300 hover:text-white hover:bg-gray-800"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline ml-2">
                  {loading ? 'Signing out...' : 'Sign Out'}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
