'use client'

import { useState } from 'react'
import { Plus, Zap } from 'lucide-react'
import { useProjects } from '@/hooks/useProjects'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { NewSuitePanel } from '@/components/projects/NewSuitePanel'
import { EmptyState } from '@/components/shared/EmptyState'

export default function ProjectListPage() {
  const { data: projects, isLoading, isError } = useProjects()
  const [showPanel, setShowPanel] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-indigo-600" />
            <span className="text-base font-bold text-gray-900 tracking-tight">EvalSnap</span>
          </div>
          <button
            onClick={() => setShowPanel(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Suite
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Eval Suites</h1>
          <p className="text-sm text-gray-500 mt-1">
            Paste your prompt, generate test cases, and catch regressions before they reach users.
          </p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-white border border-gray-200 rounded-lg animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-4 py-3">
            Failed to load projects. Make sure the backend is running.
          </div>
        )}

        {!isLoading && !isError && projects && projects.length === 0 && (
          <EmptyState
            message="No eval suites yet. Create your first suite to get started."
            actionLabel="New Suite"
            onAction={() => setShowPanel(true)}
          />
        )}

        {!isLoading && !isError && projects && projects.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>

      {showPanel && <NewSuitePanel onClose={() => setShowPanel(false)} />}
    </div>
  )
}
