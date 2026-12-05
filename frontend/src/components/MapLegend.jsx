import { ramp, RISK_COLORS } from '../utils/colors.js'

export default function MapLegend({ layer, max, tileLegend }) {
  if (!layer) return null
  const hi = layer.max ?? max ?? 100
  const grad = `linear-gradient(90deg, ${[0, .25, .5, .75, 1].map((t) => ramp(layer.stops, t)).join(',')})`
  return (
    <div className="pointer-events-auto rounded-xl border border-forest-100 bg-surface/95 p-3 text-xs shadow-md" aria-label="Map legend">
      <p className="mb-1 font-semibold text-brand">{layer.label}</p>
      <div className="h-2.5 w-44 rounded-full" style={{ background: grad }} />
      <div className="mt-0.5 flex w-44 justify-between text-muted"><span>{layer.min}</span><span>{Math.round(hi)}{layer.unit}</span></div>
      {tileLegend && <div className="mt-2 space-y-1 border-t border-forest-100 pt-2">{tileLegend}</div>}
      <p className="mt-2 text-faint">Grey = no valid data</p>
    </div>
  )
}

export function RiskLegend() {
  return (
    <div className="space-y-1">
      {['Low', 'Moderate', 'High', 'Very high'].map((k) => (
        <div key={k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: RISK_COLORS[k] }} />{k}</div>
      ))}
    </div>
  )
}

export function FloodTileLegend() {
  return (
    <>
      <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-rose-600" />Newly inundated (estimate)</div>
      <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm bg-blue-700" />Permanent / reference water</div>
    </>
  )
}
