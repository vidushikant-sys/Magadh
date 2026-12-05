import { Info } from 'lucide-react'
import DataBadge from './DataBadge.jsx'

export default function DataMeta({ result, className = '' }) {
  if (!result) return null
  const m = result.meta || {}
  return (
    <div className={`rounded-xl border border-forest-100 bg-forest-50/60 p-3 text-xs text-muted ${className}`}>
      <div className="mb-1.5 flex flex-wrap items-center gap-2">
        <DataBadge mode={result.mode} />
        <span className="font-semibold text-brand">{m.title}</span>
      </div>
      <dl className="grid gap-x-4 gap-y-0.5 sm:grid-cols-2">
        <div><dt className="inline font-semibold">Dataset: </dt><dd className="inline">{m.dataset}</dd></div>
        <div><dt className="inline font-semibold">Resolution: </dt><dd className="inline">{m.resolution || 'n/a'}</dd></div>
        <div><dt className="inline font-semibold">Range: </dt><dd className="inline">{m.start} to {m.end}</dd></div>
        <div><dt className="inline font-semibold">Latest observation: </dt><dd className="inline">{m.observation_date || 'n/a'}</dd></div>
        {m.scenes_used != null && <div><dt className="inline font-semibold">Scenes/composites used: </dt><dd className="inline">{m.scenes_used}</dd></div>}
      </dl>
      {m.note && <p className="mt-1.5 flex gap-1.5"><Info size={14} className="mt-0.5 shrink-0" strokeWidth={2} />{m.note}</p>}
    </div>
  )
}
