'use client'

import { Sparkles, Loader2 } from 'lucide-react'
import { useGenerateCases } from '@/hooks/useGenerateCases'

interface GenerateCasesButtonProps {
  evalId: number
  onSuccess: () => void
}

export function GenerateCasesButton({ evalId, onSuccess }: GenerateCasesButtonProps) {
  const mutation = useGenerateCases(evalId)

  function handleClick() {
    mutation.mutate(
      { count: 10 },
      {
        onSuccess: () => {
          onSuccess()
        },
      }
    )
  }

  return (
    <button
      onClick={handleClick}
      disabled={mutation.isPending}
      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
    >
      {mutation.isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Sparkles className="h-4 w-4" />
      )}
      {mutation.isPending ? 'Generating…' : 'Generate 10 Cases'}
    </button>
  )
}
