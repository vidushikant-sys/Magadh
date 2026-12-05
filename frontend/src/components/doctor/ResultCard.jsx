import { AlertTriangle, CheckCircle2, MessageCircle, Phone, ShieldAlert, Sparkles, WifiOff } from 'lucide-react'
import { KISAN_CALL_CENTRE } from '../../utils/diagnose.js'

const SEVERITY = {
  severe: { label: 'Act today', tone: 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200', Icon: AlertTriangle },
  moderate: { label: 'Act this week', tone: 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200', Icon: ShieldAlert },
  mild: { label: 'Keep watching', tone: 'border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200', Icon: ShieldAlert },
  none: { label: 'No clear problem found', tone: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200', Icon: CheckCircle2 },
}
const CONF = { high: 'Strong match', medium: 'Possible', low: 'Less likely' }
const CONF_TONE = {
  high: 'bg-forest-100 text-brand', medium: 'bg-saffron-100 text-saffron-600', low: 'bg-slate-100 dark:bg-slate-800 text-muted',
}

export function shareText(result, cropLabel) {
  const lines = [`Crop check${cropLabel ? ` (${cropLabel})` : ''} · MAGADHA ACRELYTICS Crop Doctor`, result.summary]
  if (result.actions?.length) lines.push('', 'What to do:', ...result.actions.map((a) => `• ${a}`))
  lines.push('', `This is general advice, not an official diagnosis. Kisan Call Centre: ${KISAN_CALL_CENTRE}`)
  return lines.join('\n')
}

export default function ResultCard({ result, cropLabel, thumb }) {
  if (!result) return null
  const sev = SEVERITY[result.severity] || SEVERITY.none
  const SevIcon = sev.Icon
  const offline = result.source === 'offline'
  const retake = !result.is_plant_photo || result.photo_quality === 'poor'
  return (
    <section className="card p-4 sm:p-5" aria-live="polite" aria-label="Crop check result">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="card-title">Result{cropLabel ? ` · ${cropLabel}` : ''}</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-2.5 py-1 text-xs font-bold text-brand">
          {offline ? <WifiOff size={14} /> : <Sparkles size={14} />}{offline ? 'Offline symptom check' : 'AI photo check'}
        </span>
      </div>

      <div className={`flex items-start gap-3 rounded-xl border p-3 ${retake ? SEVERITY.mild.tone : sev.tone}`}>
        <SevIcon size={22} className="mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-wide">{retake ? 'Retake the photo' : sev.label}</p>
          <p className="mt-1 text-[15px] leading-relaxed">{result.summary}</p>
        </div>
      </div>

      {thumb && <img src={thumb} alt="Your crop photo" className="mt-3 h-28 w-28 rounded-xl border border-line object-cover" />}

      {result.findings?.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-bold text-brand">Most likely causes</h3>
          <ul className="mt-2 space-y-2">
            {result.findings.map((f) => (
              <li key={f.name} className="rounded-xl border border-forest-100 p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-ink">{f.name}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${CONF_TONE[f.confidence] || CONF_TONE.low}`}>{CONF[f.confidence] || CONF.low}</span>
                </div>
                {f.evidence && <p className="mt-1 text-muted">{f.evidence}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.actions?.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-bold text-brand">What to do</h3>
          <ol className="mt-2 space-y-2">
            {result.actions.map((a, i) => (
              <li key={a} className="flex gap-3 text-[15px] leading-snug">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-forest-700 text-xs font-bold text-white">{i + 1}</span>
                <span>{a}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {result.avoid?.length > 0 && (
        <div className="mt-4 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/30 p-3 text-sm text-rose-900 dark:text-rose-200">
          <p className="font-bold">Please avoid</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{result.avoid.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      )}

      {result.follow_up?.length > 0 && (
        <div className="mt-4 text-sm text-muted">
          <p className="font-semibold text-ink">To be more certain, check:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">{result.follow_up.map((q) => <li key={q}>{q}</li>)}</ul>
        </div>
      )}

      <div className="mt-4 rounded-xl bg-forest-50 p-3 text-sm text-brand">
        <p className="font-bold">Need expert help?</p>
        <p className="mt-0.5 text-ink/80">{result.help}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a className="btn-primary min-h-11" href={`tel:${KISAN_CALL_CENTRE.replace(/-/g, '')}`}><Phone size={16} />Call Kisan Call Centre</a>
          <a className="btn-ghost min-h-11" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(shareText(result, cropLabel))}`}><MessageCircle size={16} />Share on WhatsApp</a>
        </div>
      </div>

      <p className="mt-3 text-xs text-faint">
        General guidance, not an official diagnosis. For safety this tool never gives chemical names or doses: ask your Krishi Vigyan Kendra (KVK) or block agriculture officer.
      </p>
    </section>
  )
}
