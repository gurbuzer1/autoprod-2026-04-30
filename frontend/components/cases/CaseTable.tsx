'use client'

import { Trash2 } from 'lucide-react'
import { useDeleteCase } from '@/hooks/useCases'
import type { TestCase } from '@/lib/types'

interface CaseTableProps {
  evalId: number
  cases: TestCase[]
}

const ASSERTION_BADGE_COLORS: Record<string, string> = {
  exact: 'bg-blue-50 text-blue-700',
  contains: 'bg-purple-50 text-purple-700',
  llm_judge: 'bg-amber-50 text-amber-700',
  regex: 'bg-green-50 text-green-700',
}

export function CaseTable({ evalId, cases }: CaseTableProps) {
  const deleteMutation = useDeleteCase(evalId)

  if (cases.length === 0) {
    return (
      <div className="text-center py-10 text-sm text-gray-400 border border-dashed border-gray-200 rounded-lg">
        No test cases yet. Click <span className="font-medium text-gray-600">Generate Cases</span> to start.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-10">
              #
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Input
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Expected Output
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
              Assertion Type
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {cases.map((tc, idx) => {
            const badgeClass =
              ASSERTION_BADGE_COLORS[tc.assertion_type] ?? 'bg-gray-100 text-gray-600'
            return (
              <tr key={tc.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-400 font-mono text-xs">{idx + 1}</td>
                <td className="px-4 py-3 text-gray-700 max-w-xs">
                  <p className="truncate" title={tc.input_text}>
                    {tc.input_text}
                  </p>
                </td>
                <td className="px-4 py-3 text-gray-700 max-w-xs">
                  <p className="truncate" title={tc.expected_output}>
                    {tc.expected_output}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${badgeClass}`}
                  >
                    {tc.assertion_type}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => deleteMutation.mutate(tc.id)}
                    disabled={deleteMutation.isPending}
                    className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors disabled:opacity-40"
                    title="Delete case"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
