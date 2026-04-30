'use client'

import Link from 'next/link'
import { FolderOpen, ArrowRight } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface ProjectCardProps {
  project: {
    id: number
    name: string
    created_at: string
  }
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block bg-white border border-gray-200 rounded-lg p-5 hover:border-indigo-400 hover:shadow-md transition-all duration-150"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-9 h-9 bg-indigo-50 rounded-md flex items-center justify-center">
            <FolderOpen className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 group-hover:text-indigo-700 transition-colors">
              {project.name}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Created {formatDate(project.created_at)}</p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-indigo-500 transition-colors mt-1" />
      </div>
    </Link>
  )
}
