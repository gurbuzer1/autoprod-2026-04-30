import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { API } from '@/lib/constants'
import type { Project } from '@/lib/types'

export function useProjects() {
  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: () => fetch(API.projects).then((r) => r.json()),
  })
}

export function useCreateProject() {
  const qc = useQueryClient()
  return useMutation<Project, Error, { name: string }>({
    mutationFn: (data) =>
      fetch(API.projects, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then((r) => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  })
}
