import { CheckCircle2, Clock, RefreshCw, Trash2, XCircle } from 'lucide-react'
import Card from '../Card.jsx'

const STATUS = {
  queued: { label: 'Waiting for network', Icon: Clock, tone: 'bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200' },
  done: { label: 'Checked', Icon: CheckCircle2, tone: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200' },
  error: { label: 'Could not check', Icon: XCircle, tone: 'bg-rose-100 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200' },
}

const when = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function SavedChecks({ cases, online, busyId, onOpen, onRetry, onRemove }) {
  return (
    <Card title="Saved on this phone" right={<span className="text-xs text-faint">{cases.length} saved</span>}>
      {!cases.length ? (
        <p className="text-sm text-faint">Photos you check are kept here. A photo taken without internet is saved and checked automatically when the network returns.</p>
      ) : (
        <ul className="space-y-2">
          {cases.map((c) => {
            const st = STATUS[c.status] || STATUS.error
            const Icon = st.Icon
            return (
              <li key={c.id} className="flex items-center gap-3 rounded-xl border border-forest-100 p-2">
                <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => onOpen(c)} disabled={c.status !== 'done'} aria-label={`Open check from ${when(c.createdAt)}`}>
                  <img src={`data:${c.mime};base64,${c.image}`} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink">{c.cropLabel || 'Crop'} · {when(c.createdAt)}</span>
                    <span className={`mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${st.tone}`}><Icon size={12} />{st.label}</span>
                    {c.status !== 'done' && c.error && <span className="mt-0.5 block truncate text-[11px] text-faint">{c.error}</span>}
                  </span>
                </button>
                {c.status !== 'done' && online && (
                  <button className="btn-ghost !p-2" onClick={() => onRetry(c)} disabled={busyId === c.id} aria-label="Check now"><RefreshCw size={16} className={busyId === c.id ? 'animate-spin' : ''} /></button>
                )}
                <button className="btn-ghost !p-2" onClick={() => onRemove(c)} aria-label="Delete saved check"><Trash2 size={16} /></button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
