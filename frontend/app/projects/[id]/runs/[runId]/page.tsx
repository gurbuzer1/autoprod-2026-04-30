'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Zap, Loader2 } from 'lucide-react'
import { useRunDetail } from '@/hooks/useRunDetail'
import { RunStats } from '@/components/runs/RunStats'
import { RunDetailView } from '@/components/runs/RunDetailView'
import { formatDateTime } from '@/lib/utils'

export default function RunDetailPage() {
  const params = useParams()
  const id = params.id as string
  const runId = params.runId as string

  const { runQuery, resultsQuery } = useRunDetail(id, runId)

  const isLoading = runQuery.isLoading || resultsQuery.isLoading
  const run = runQuery.data
  const results = resultsQuery.data ?? []

  const passed = results.filter((r) => r.passed).length
  const total = results.length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <Link
            href={`/projects/${id}`}
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Zap className="h-5 w-5 text-indigo-600" />
          <span className="text-base font-bold text-gray-900 tracking-tight">EvalSnap</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 text-indigo-600 animate-spin" />
          </div>
        )}

        {!isLoading && !run && (
          <div className="text-sm text-gray-500 text-center py-20">Run not found.</div>
        )}

        {!isLoading && run && (
          <>
            {/* Run header */}
            <div className="mb-6">
              <h1 className="text-xl font-bold text-gray-900">Run #{run.id}</h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5">
                <span className="text-sm text-gray-500">
                  Model: <span className="font-medium text-gray-700">{run.model}</span>
                </span>
                <span className="text-gray-300">·</span>
                <span className="text-sm text-gray-500">
                  Started:{' '}
                  <span className="font-medium text-gray-700">
                    {formatDateTime(run.started_at ?? run.created_at)}
                  </span>
                </span>
                <span className="text-gray-300">·</span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    run.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : run.status === 'failed'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {run.status}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="mb-6">
              <RunStats passed={passed} total={total} />
            </div>

            {/* Per-case results */}
            <RunDetailView results={results} />
          </>
        )}
      </main>
    </div>
  )
}
