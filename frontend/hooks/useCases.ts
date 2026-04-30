import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { API } from '@/lib/constants'
import type { TestCase } from '@/lib/types'

export function useCases(evalId: number | null | undefined) {
  return useQuery<TestCase[]>({
    queryKey: ['evals', evalId, 'cases'],
    queryFn: () => fetch(API.cases(evalId!)).then((r) => r.json()),
    enabled: !!evalId,
  })
}

export function useDeleteCase(evalId: number | null | undefined) {
  const qc = useQueryClient()
  return useMutation<void, Error, number>({
    mutationFn: (caseId) =>
      fetch(`${API.cases(evalId!)  }/${caseId}`, {
        method: 'DELETE',
      }).then((r) => {
        if (!r.ok) throw new Error('Failed to delete case')
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evals', evalId, 'cases'] }),
  })
}
