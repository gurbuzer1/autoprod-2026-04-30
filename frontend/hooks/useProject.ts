import { useQuery } from '@tanstack/react-query'
import { API } from '@/lib/constants'
import type { Eval, Project } from '@/lib/types'

export interface ProjectWithEvals extends Project {
  evals?: Eval[]
}

export function useProject(id: number | string) {
  return useQuery<ProjectWithEvals>({
    queryKey: ['projects', id],
    queryFn: () => fetch(API.project(id)).then((r) => r.json()),
    enabled: !!id,
  })
}

export function useProjectEvals(projectId: number | string) {
  return useQuery<Eval[]>({
    queryKey: ['projects', projectId, 'evals'],
    queryFn: () => fetch(API.projectEvals(projectId)).then((r) => r.json()),
    enabled: !!projectId,
  })
}
