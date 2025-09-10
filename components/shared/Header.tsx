'use client';

import Link from 'next/link';
import Logo from './Logo';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function Header() {
  
  // Simple state for language and currency - can be moved to context later
  const [language] = useState('EN');
  const [currency] = useState('USD');
  const supabase = createClient();
  const [displayName, setDisplayName] = useState<string>('francisco');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      const user = data.user;
      if (user) {
        const name = (user.user_metadata?.first_name && user.user_metadata?.last_name)
          ? `${user.user_metadata.first_name} ${user.user_metadata.last_name}`
          : (user.email ?? 'User');
        setDisplayName(name);
      }
    })();
    return () => { mounted = false; };
  }, [supabase]);
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 dark:bg-gray-900 dark:border-gray-800">
      <div className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="flex justify-between items-center h-16">
          {/* Left side - empty on desktop (sidebar handles nav), logo on mobile */}
          <div className="md:hidden">
            <Logo size="sm" showText={true} />
          </div>
          
          {/* Right side - actions */}
          <div className="flex items-center space-x-4">
            <span className="text-sm text-foreground hidden sm:inline">{displayName}</span>
            <span className="text-sm text-muted-foreground hidden sm:inline">{language.toUpperCase()} · {currency}</span>
            <div className="hidden sm:inline-flex">
              <ThemeToggle />
            </div>
            <AuthButtons />
          </div>
        </div>
      </div>
    </header>
  );
}

function AuthButtons() {
  const supabase = createClient();
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;
      setHasSession(!!data.session);
    })();
    return () => { mounted = false; };
  }, [supabase]);

  if (!hasSession) {
    return (
      <Link href="/auth/login" className="btn btn-primary">Sign In</Link>
    );
  }
  return (
    <button className="btn btn-outline" onClick={async () => { await supabase.auth.signOut(); window.location.href = '/'; }}>
      Log Out
    </button>
  );
}
