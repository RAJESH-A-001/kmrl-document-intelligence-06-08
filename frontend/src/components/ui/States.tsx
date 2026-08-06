import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

interface LoadingStateProps {
  message?: string
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-kmrl-slate">
      <Loader2 className="mb-3 h-8 w-8 animate-spin text-kmrl-teal" />
      <p className="text-sm">{message}</p>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-kmrl-border bg-white py-16 px-6 text-center">
      {icon && <div className="mb-4 text-kmrl-slate">{icon}</div>}
      <h3 className="text-lg font-semibold text-kmrl-navy">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-kmrl-slate">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
      <p className="text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Retry
        </button>
      )}
    </div>
  )
}
