import { useQuery } from '@tanstack/react-query'
import { API } from '@/lib/constants'
import type { EvalRun, RunResult } from '@/lib/types'

export function useRunDetail(
  projectId: number | string | null | undefined,
  runId: number | string | null | undefined
) {
  const runQuery = useQuery<EvalRun>({
    queryKey: ['runs', runId],
    queryFn: () => fetch(API.run(runId!)).then((r) => r.json()),
    enabled: !!runId,
  })

  const resultsQuery = useQuery<RunResult[]>({
    queryKey: ['runs', runId, 'results'],
    queryFn: () => fetch(API.runResults(runId!)).then((r) => r.json()),
    enabled: !!runId,
  })

  return { runQuery, resultsQuery }
}
