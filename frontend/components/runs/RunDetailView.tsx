'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, ChevronDown, ChevronRight } from 'lucide-react'
import type { RunResult } from '@/lib/types'
import { EmptyState } from '@/components/shared/EmptyState'

interface RunDetailViewProps {
  results: RunResult[]
}

function DiffRow({ diffText }: { diffText: string }) {
  return (
    <tr className="bg-gray-50">
      <td colSpan={6} className="px-4 py-3">
        <p className="text-xs font-medium text-gray-500 mb-1.5">Diff</p>
        <pre className="text-xs text-gray-700 bg-white border border-gray-200 rounded p-3 overflow-x-auto whitespace-pre-wrap font-mono leading-relaxed">
          {diffText}
        </pre>
      </td>
    </tr>
  )
}

function ResultRow({ result, index }: { result: RunResult; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const hasDiff = !!result.diff_text

  return (
    <>
      <tr
        className={`${hasDiff ? 'cursor-pointer hover:bg-gray-50' : ''} transition-colors`}
        onClick={() => hasDiff && setExpanded((e) => !e)}
      >
        <td className="px-4 py-3 text-gray-400 font-mono text-xs w-10">
          {index + 1}
        </td>
        <td className="px-4 py-3 text-gray-700 max-w-[160px]">
          <p className="truncate text-sm" title={result.input_text ?? ''}>
            {result.input_text ?? <span className="text-gray-400 italic">—</span>}
          </p>
        </td>
        <td className="px-4 py-3 text-gray-700 max-w-[160px]">
          <p className="truncate text-sm" title={result.expected_output ?? ''}>
            {result.expected_output ?? <span className="text-gray-400 italic">—</span>}
          </p>
        </td>
        <td className="px-4 py-3 text-gray-700 max-w-[160px]">
          <p className="truncate text-sm" title={result.actual_output}>
            {result.actual_output}
          </p>
        </td>
        <td className="px-4 py-3 w-24">
          {result.passed ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <CheckCircle className="h-3 w-3" />
              PASS
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              <XCircle className="h-3 w-3" />
              FAIL
            </span>
          )}
        </td>
        <td className="px-4 py-3 w-16 text-center">
          {hasDiff ? (
            <button className="p-1 text-gray-400 hover:text-gray-700 transition-colors rounded">
              {expanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span className="text-gray-200 text-xs">—</span>
          )}
        </td>
      </tr>
      {expanded && hasDiff && <DiffRow diffText={result.diff_text!} />}
    </>
  )
}

export function RunDetailView({ results }: RunDetailViewProps) {
  if (results.length === 0) {
    return <EmptyState message="No results available for this run." />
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
              Expected
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actual Output
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
              Status
            </th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
              Diff
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {results.map((result, idx) => (
            <ResultRow key={result.id} result={result} index={idx} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
