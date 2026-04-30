'use client'

import { cn } from '@/lib/utils'

interface RunStatsProps {
  passed: number
  total: number
}

export function RunStats({ passed, total }: RunStatsProps) {
  const pct = total === 0 ? 0 : Math.round((passed / total) * 100)

  const badgeClass =
    pct > 70
      ? 'bg-green-100 text-green-800'
      : pct > 50
        ? 'bg-yellow-100 text-yellow-800'
        : 'bg-red-100 text-red-800'

  const barClass =
    pct > 70 ? 'bg-green-500' : pct > 50 ? 'bg-yellow-400' : 'bg-red-500'

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-medium text-gray-500">Pass Rate</p>
          <p className="text-2xl font-bold text-gray-900 mt-0.5">
            {passed} <span className="text-gray-400 text-lg font-normal">/ {total}</span>
          </p>
        </div>
        <span
          className={cn(
            'inline-flex items-center px-3 py-1 rounded-full text-lg font-bold',
            badgeClass
          )}
        >
          {pct}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
        <div
          className={cn('h-2.5 rounded-full transition-all duration-500', barClass)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-1.5">
        {passed} passed · {total - passed} failed · {total} total
      </p>
    </div>
  )
}
