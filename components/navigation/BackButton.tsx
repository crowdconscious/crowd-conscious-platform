'use client'

import Link from 'next/link'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

interface BackButtonProps {
  href: string
  label?: string
  className?: string
}

export default function BackButton({ 
  href, 
  label = "Back", 
  className = "" 
}: BackButtonProps) {
  return (
    <Link 
      href={href}
      className={`inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors ${className}`}
    >
      <ArrowLeftIcon className="h-4 w-4" />
      <span>{label}</span>
    </Link>
  )
}