'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Zap, Loader2 } from 'lucide-react'
import { useProject, useProjectEvals } from '@/hooks/useProject'
import { useCases } from '@/hooks/useCases'
import { useRuns } from '@/hooks/useRuns'
import { CaseTable } from '@/components/cases/CaseTable'
import { GenerateCasesButton } from '@/components/cases/GenerateCasesButton'
import { RunHistory } from '@/components/runs/RunHistory'
import { useQueryClient } from '@tanstack/react-query'
import { formatDate } from '@/lib/utils'
import { API } from '@/lib/constants'

type Tab = 'cases' | 'runs' | 'settings'

export default function ProjectDetailPage() {
  const params = useParams()
  const id = params.id as string
  const [activeTab, setActiveTab] = useState<Tab>('cases')
  const [alertEmail, setAlertEmail] = useState('')
  const [alertSaving, setAlertSaving] = useState(false)
  const [alertSaved, setAlertSaved] = useState(false)
  const [alertError, setAlertError] = useState<string | null>(null)
  const qc = useQueryClient()

  const { data: project, isLoading: projectLoading } = useProject(id)
  const { data: evals, isLoading: evalsLoading } = useProjectEvals(id)

  const activeEval = evals && evals.length > 0 ? evals[0] : null
  const evalId = activeEval?.id ?? null

  const { data: cases, isLoading: casesLoading } = useCases(evalId)

  const isLoading = projectLoading || evalsLoading

  const tabs: { key: Tab; label: string }[] = [
    { key: 'cases', label: 'Cases' },
    { key: 'runs', label: 'Runs' },
    { key: 'settings', label: 'Settings' },
  ]

  async function handleAlertSave(e: React.FormEvent) {
    e.preventDefault()
    if (!alertEmail.trim() || !id) return
    setAlertSaving(true)
    setAlertError(null)
    setAlertSaved(false)
    try {
      const res = await fetch(API.alertSubs(id), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: alertEmail.trim(), threshold: 0.7 }),
      })
      if (!res.ok) throw new Error('Failed to save subscription')
      setAlertSaved(true)
      setAlertEmail('')
    } catch (err) {
      setAlertError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setAlertSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-6 w-6 text-indigo-600 animate-spin" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500 text-sm">Project not found.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <Link
            href="/projects"
            className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Zap className="h-5 w-5 text-indigo-600" />
          <span className="text-base font-bold text-gray-900 tracking-tight">EvalSnap</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Project header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">{project.name}</h1>
          <p className="text-sm text-gray-400 mt-1">Created {formatDate(project.created_at)}</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex gap-6">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Cases tab */}
        {activeTab === 'cases' && (
          <div>
            {!evalId ? (
              <div className="text-sm text-gray-500 bg-white border border-gray-200 rounded-lg p-6 text-center">
                No eval found for this project.
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-gray-500">
                    {cases ? `${cases.length} test case${cases.length !== 1 ? 's' : ''}` : ''}
                  </p>
                  <GenerateCasesButton
                    evalId={evalId}
                    onSuccess={() => qc.invalidateQueries({ queryKey: ['evals', evalId, 'cases'] })}
                  />
                </div>
                {casesLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 text-indigo-600 animate-spin" />
                  </div>
                ) : (
                  <CaseTable evalId={evalId} cases={cases ?? []} />
                )}
              </>
            )}
          </div>
        )}

        {/* Runs tab */}
        {activeTab === 'runs' && (
          <div>
            {!evalId ? (
              <div className="text-sm text-gray-500 bg-white border border-gray-200 rounded-lg p-6 text-center">
                No eval found for this project.
              </div>
            ) : (
              <RunHistory projectId={id} evalId={evalId} />
            )}
          </div>
        )}

        {/* Settings tab */}
        {activeTab === 'settings' && (
          <div className="max-w-md">
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h2 className="text-sm font-semibold text-gray-900 mb-1">Alert Subscriptions</h2>
              <p className="text-xs text-gray-500 mb-4">
                Get notified by email when the pass rate drops below 70%.
              </p>
              <form onSubmit={handleAlertSave} className="space-y-3">
                <input
                  type="email"
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                {alertError && (
                  <p className="text-xs text-red-600">{alertError}</p>
                )}
                {alertSaved && (
                  <p className="text-xs text-green-600">Subscription saved!</p>
                )}
                <button
                  type="submit"
                  disabled={alertSaving || !alertEmail.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                  {alertSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {alertSaving ? 'Saving…' : 'Save Subscription'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
