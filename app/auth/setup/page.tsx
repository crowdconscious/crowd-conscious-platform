'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useTheme } from 'next-themes';

export default function ProfileSetupPage() {
  const router = useRouter();
  const supabase = createClient();
  const { theme } = useTheme();
  const [language, setLanguage] = useState('en');
  const [currency, setCurrency] = useState('USD');
  const [userType, setUserType] = useState<'individual' | 'brand'>('individual');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      if (!data.user) {
        router.replace('/auth/login');
      } else {
        const meta = data.user.user_metadata || {};
        const defaultName = [meta.first_name, meta.last_name].filter(Boolean).join(' ').trim();
        if (defaultName) setName(defaultName);
        if (meta.user_type === 'brand' || meta.user_type === 'individual') setUserType(meta.user_type);
      }
    })();
    return () => { mounted = false; };
  }, [supabase, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.replace('/auth/login');

    // Store preferences in user metadata
    await supabase.auth.updateUser({
      data: {
        display_name: name,
        user_type: userType,
        pref_language: language,
        pref_currency: currency,
        pref_theme: theme,
      }
    });

    // Upsert into public profiles table with correct structure
    const { error: userError } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email ?? '',
      user_type: userType,
      full_name: name,
      business_name: userType === 'brand' ? name : null,
    });

    if (userError) {
      console.error('Error creating user profile:', userError);
      alert('Error setting up profile. Please try again.');
      setSaving(false);
      return;
    }

    router.replace('/dashboard');
    setSaving(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-foreground mb-6">Set up your profile</h1>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm text-foreground mb-1">Name</label>
            <input className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-high-contrast focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 dark:focus:border-teal-400 transition-colors min-h-[44px]" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" required />
          </div>
          <div>
            <label className="block text-sm text-foreground mb-2">I am a...</label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setUserType('individual')} className={`btn ${userType==='individual' ? 'btn-primary' : 'btn-outline'}`}>Individual</button>
              <button type="button" onClick={() => setUserType('brand')} className={`btn ${userType==='brand' ? 'btn-primary' : 'btn-outline'}`}>Brand</button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={saving}>{saving ? 'Saving…' : 'Save and continue'}</button>
        </form>
      </div>
    </div>
  );
}


