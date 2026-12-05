import { FlaskConical, Satellite } from 'lucide-react'

export default function DataBadge({ mode, className = '' }) {
  if (!mode) return null
  const demo = mode === 'demo'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${demo ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 ring-1 ring-amber-300 dark:ring-amber-700' : 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 ring-1 ring-emerald-300 dark:ring-emerald-700'} ${className}`}
      title={demo ? 'Synthetic data for exploring the interface. Not satellite observations.' : 'Computed from Google Earth Engine datasets.'}
    >
      {demo ? <FlaskConical size={14} strokeWidth={2} /> : <Satellite size={14} strokeWidth={2} />}
      {demo ? 'DEMO DATA' : 'LIVE SATELLITE DATA'}
    </span>
  )
}
