export const API = {
  projects: '/api/projects',
  project: (id: number | string) => `/api/projects/${id}`,
  projectEvals: (id: number | string) => `/api/projects/${id}/evals`,
  evals: (projectId: number | string) => `/api/projects/${projectId}/evals`,
  eval: (evalId: number | string) => `/api/evals/${evalId}`,
  cases: (evalId: number | string) => `/api/evals/${evalId}/test-cases`,
  generateCases: (evalId: number | string) => `/api/evals/${evalId}/cases/generate`,
  runs: (evalId: number | string) => `/api/evals/${evalId}/runs`,
  run: (runId: number | string) => `/api/runs/${runId}`,
  runResults: (runId: number | string) => `/api/runs/${runId}/results`,
  alertSubs: (projectId: number | string) => `/api/projects/${projectId}/alert-subscriptions`,
} as const
