'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      alert(error.message)
    } else {
      router.push('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="main-content">
      <div className="container flex items-center justify-center min-h-screen">
      <div className="card w-full max-w-md">
        <h1 className="gradient-text mb-6" style={{fontSize: 'var(--text-2xl)'}}>Welcome Back</h1>
        <form onSubmit={handleLogin} style={{display: 'flex', flexDirection: 'column', gap: 'var(--space-4)'}}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input w-full"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="input w-full"
          />
          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="mt-4 text-center" style={{fontSize: 'var(--text-sm)', color: 'var(--text-secondary)'}}>
          Don't have an account?{' '}
          <Link href="/auth/signup" style={{color: 'var(--color-primary)'}} className="hover:underline">
            Sign up
          </Link>
        </p>
        <div className="mt-4 text-center">
          <Link href="/" style={{fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)'}} className="hover:text-primary">
            ← Back to Home
          </Link>
        </div>
      </div>
      </div>
    </div>
  )
}
