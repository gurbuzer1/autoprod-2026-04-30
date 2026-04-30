'use client'

import Link from 'next/link'
import { Play, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react'
import { useRuns, useTriggerRun } from '@/hooks/useRuns'
import { formatDateTime } from '@/lib/utils'
import { EmptyState } from '@/components/shared/EmptyState'
import type { EvalRun } from '@/lib/types'

interface RunHistoryProps {
  projectId: string
  evalId: number
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <CheckCircle className="h-3 w-3" />
        completed
      </span>
    )
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        <XCircle className="h-3 w-3" />
        failed
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
      <Clock className="h-3 w-3" />
      {status}
    </span>
  )
}

function RunSummaryRow({ run, projectId }: { run: EvalRun; projectId: string }) {
  const passRate =
    run.pass_rate != null ? `${Math.round(run.pass_rate * 100)}%` : '—'

  const passRateClass =
    run.pass_rate == null
      ? 'text-gray-400'
      : run.pass_rate > 0.7
        ? 'text-green-700 font-semibold'
        : run.pass_rate > 0.5
          ? 'text-yellow-700 font-semibold'
          : 'text-red-700 font-semibold'

  return (
    <Link
      href={`/projects/${projectId}/runs/${run.id}`}
      className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors group"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-800 group-hover:text-indigo-700 transition-colors">
            Run #{run.id}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {formatDateTime(run.started_at ?? run.created_at)} · Model:{' '}
            <span className="text-gray-600">{run.model}</span>
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 flex-shrink-0 ml-4">
        <span className={`text-sm ${passRateClass}`}>{passRate}</span>
        <StatusBadge status={run.status} />
      </div>
    </Link>
  )
}

export function RunHistory({ projectId, evalId }: RunHistoryProps) {
  const { data: runs, isLoading, isError } = useRuns(evalId)
  const triggerMutation = useTriggerRun(evalId)

  const completedRuns = runs?.filter((r) => r.status === 'completed') ?? []
  const lastPassRate =
    completedRuns.length > 0 && completedRuns[0].pass_rate != null
      ? `${Math.round(completedRuns[0].pass_rate * 100)}%`
      : '—'
  const totalRuns = runs?.length ?? 0

  if (isError) {
    return (
      <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-3">
        Failed to load runs.
      </div>
    )
  }

  return (
    <div>
      {/* Summary + trigger */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">Total Runs</p>
            <p className="text-lg font-bold text-gray-900">{totalRuns}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide">Last Pass Rate</p>
            <p className="text-lg font-bold text-gray-900">{lastPassRate}</p>
          </div>
        </div>
        <button
          onClick={() => triggerMutation.mutate({ model: 'gpt-4o-mini' })}
          disabled={triggerMutation.isPending}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {triggerMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {triggerMutation.isPending ? 'Starting…' : 'Run Evals'}
        </button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="h-5 w-5 text-indigo-600 animate-spin" />
        </div>
      )}

      {!isLoading && runs && runs.length === 0 && (
        <EmptyState message="No runs yet. Click Run Evals to trigger your first evaluation." />
      )}

      {!isLoading && runs && runs.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="divide-y divide-gray-100 max-h-[480px] overflow-y-auto">
            {runs.map((run) => (
              <RunSummaryRow key={run.id} run={run} projectId={projectId} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
