
'use client'

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const AuthButton = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
    );
  }

  // Only show sign in/register buttons when user is not logged in
  if (!user) {
    return (
      <div className="flex items-center space-x-2 sm:space-x-4">
        <Link href="/auth/login">
          <Button 
            variant="outline" 
            size="sm"
            className="bg-gray-700 border-gray-600 text-gray-300 hover:text-white hover:border-green-500"
          >
            Sign In
          </Button>
        </Link>
        <Link href="/auth/signup">
          <Button 
            size="sm"
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
          >
            Get Started
          </Button>
        </Link>
      </div>
    );
  }

  // When user is logged in, return null since ProfileDropdown handles everything
  return null;
};

export default AuthButton;
