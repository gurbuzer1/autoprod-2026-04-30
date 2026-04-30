import { useMutation, useQueryClient } from '@tanstack/react-query'
import { API } from '@/lib/constants'
import type { TestCase } from '@/lib/types'

export function useGenerateCases(evalId: number | null | undefined) {
  const qc = useQueryClient()
  return useMutation<TestCase[], Error, { count?: number }>({
    mutationFn: ({ count = 10 } = {}) =>
      fetch(API.generateCases(evalId!), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count }),
      }).then((r) => {
        if (!r.ok) throw new Error('Failed to generate cases')
        return r.json()
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['evals', evalId, 'cases'] }),
  })
}
