import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { API } from '@/lib/constants'
import type { EvalRun } from '@/lib/types'

export function useRuns(evalId: number | null | undefined) {
  return useQuery<EvalRun[]>({
    queryKey: ['evals', evalId, 'runs'],
    queryFn: () => fetch(API.runs(evalId!)).then((r) => r.json()),
    enabled: !!evalId,
  })
}

export function useTriggerRun(evalId: number | null | undefined) {
  const qc = useQueryClient()
  return useMutation<EvalRun, Error, { model?: string }>({
    mutationFn: (data) =>
      fetch(API.runs(evalId!), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then((r) => {
        if (!r.ok) throw new Error('Failed to trigger run')
        return r.json()
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evals', evalId, 'runs'] }),
  })
}
