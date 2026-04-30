export interface Project {
  id: number
  name: string
  created_at: string
}

export interface Eval {
  id: number
  project_id: number
  name: string
  system_prompt: string
  description?: string
  created_at: string
}

export interface TestCase {
  id: number
  eval_id: number
  input_text: string
  expected_output: string
  assertion_type: string
  created_at: string
}

export interface EvalRun {
  id: number
  eval_id: number
  model: string
  status: string
  triggered_by: string
  pass_rate?: number
  started_at?: string
  completed_at?: string
  created_at: string
}

export interface RunResult {
  id: number
  run_id: number
  test_case_id: number
  actual_output: string
  passed: boolean
  score?: number
  diff_text?: string
  created_at: string
  input_text?: string
  expected_output?: string
}

export interface AlertSubscription {
  id: number
  project_id: number
  email: string
  threshold: number
  created_at: string
}
