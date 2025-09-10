'use client'

import { useTheme } from 'next-themes'

export default function CurrencyTotals({ brands }: { brands: { id: string; name: string; total_sponsored: number }[] }) {
  const { theme } = useTheme()
  const currency = 'USD' // Default currency
  return (
    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {brands.map((b) => (
        <div key={b.id} className="card p-4">
          <div className="text-white font-medium">{b.name}</div>
          <div className="text-muted-foreground text-sm">Total Sponsored:</div>
          <div className="text-white text-lg">{b.total_sponsored} {currency}</div>
        </div>
      ))}
    </div>
  )
}


