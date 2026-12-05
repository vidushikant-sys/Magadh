import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react'

export function Loading({ label = 'Loading data…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 py-10 text-sm text-faint ${className}`} role="status">
      <Loader2 className="animate-spin" size={18} strokeWidth={2} /> {label}
    </div>
  )
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null
  return (
    <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-900 dark:text-red-200" role="alert">
      <div className="flex items-start gap-2">
        <AlertTriangle size={18} strokeWidth={2} className="mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold">{error.message}</p>
          {error.hint && <p className="mt-1 break-words text-red-800 dark:text-red-200">{error.hint}</p>}
          {onRetry && <button onClick={onRetry} className="btn-ghost mt-2 !py-1 text-xs"><RefreshCw size={14} /> Try again</button>}
        </div>
      </div>
    </div>
  )
}

export function Empty({ children }) {
  return <p className="py-8 text-center text-sm text-faint">{children}</p>
}
