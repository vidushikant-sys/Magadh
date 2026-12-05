import { CalendarRange, MapPin } from 'lucide-react'

export function DateRange({ start, end, onChange, label = 'Date range' }) {
  const today = new Date().toISOString().slice(0, 10)
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" role="group" aria-label={label}>
      <CalendarRange size={18} strokeWidth={2} className="text-brand-soft" />
      <input type="date" className="field" value={start} max={end} onChange={(e) => onChange({ start: e.target.value, end })} aria-label="Start date" />
      <span className="text-faint">to</span>
      <input type="date" className="field" value={end} min={start} max={today} onChange={(e) => onChange({ start, end: e.target.value })} aria-label="End date" />
    </div>
  )
}

export function DistrictSelect({ districts, value, onChange, allLabel = 'All Bihar' }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <MapPin size={18} strokeWidth={2} className="text-brand-soft" />
      <select className="field" value={value || ''} onChange={(e) => onChange(e.target.value || '')} aria-label="District">
        <option value="">{allLabel}</option>
        {(districts || []).map((d) => <option key={d} value={d}>{d}</option>)}
      </select>
    </label>
  )
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="inline-flex rounded-lg border border-forest-200 bg-surface p-0.5" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} aria-pressed={value === o.value}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${value === o.value ? 'bg-forest-700 text-white' : 'text-brand hover:bg-forest-50'}`}>{o.label}</button>
      ))}
    </div>
  )
}
