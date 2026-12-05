import { X } from 'lucide-react'
import { fmt } from '../utils/format.js'
import { ndviClass, RISK_RULES } from '../utils/risk.js'
import { RISK_COLORS } from '../utils/colors.js'

const Row = ({ k, v }) => <div className="flex justify-between gap-3 border-b border-forest-50 py-1.5 text-sm"><dt className="text-muted">{k}</dt><dd className="font-semibold text-ink">{v}</dd></div>

export default function DistrictPanel({ row, onClose, demo }) {
  if (!row) return <p className="text-sm text-faint">Click a district on the map (or pick one from the list) to see its indicators.</p>
  return (
    <div>
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-brand">{row.district}</h3>
          {demo && <span className="text-xs font-bold text-amber-800 dark:text-amber-200">DEMO DATA</span>}
        </div>
        <button className="btn-ghost !p-1.5" onClick={onClose} aria-label="Clear selection"><X size={16} /></button>
      </div>
      <dl>
        <Row k="NDVI (greenness)" v={`${fmt(row.ndvi, 2)}${row.ndvi != null ? ` · ${ndviClass(row.ndvi)}` : ''}`} />
        <Row k="Rainfall (range total)" v={fmt(row.rainfall_mm, 0, ' mm')} />
        <Row k="Land surface temp." v={fmt(row.lst_c, 1, ' °C')} />
        <Row k="Est. newly flooded area" v={row.flood_pct == null ? 'No data' : `${fmt(row.flooded_km2, 1)} km² (${fmt(row.flood_pct, 2)}%)`} />
        <Row k="Cropland area" v={fmt(row.cropland_km2, 0, ' km²')} />
        <div className="flex items-center justify-between pt-2 text-sm">
          <span className="text-muted">Agricultural stress</span>
          <span className="rounded-full px-2.5 py-0.5 font-bold text-white" style={{ background: RISK_COLORS[row.riskLabel] }}>{row.riskLabel}{row.risk != null ? ` · ${row.risk}` : ''}</span>
        </div>
      </dl>
      <p className="mt-3 text-xs text-faint">{RISK_RULES}</p>
    </div>
  )
}
