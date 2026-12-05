import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import DataBadge from '../components/DataBadge.jsx'
import DataMeta from '../components/DataMeta.jsx'
import { DateRange } from '../components/Controls.jsx'
import { Loading } from '../components/StateViews.jsx'
import { useAllModules } from '../hooks/useAllModules.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { useSettings } from '../hooks/useSettings.jsx'
import { api } from '../services/api.js'
import { RISK_COLORS } from '../utils/colors.js'
import { fmt } from '../utils/format.js'
import { RISK_RULES } from '../utils/risk.js'

const COLS = [['district', 'District'], ['ndvi', 'NDVI'], ['rainfall_mm', 'Rain (mm)'], ['lst_c', 'LST (°C)'], ['flood_pct', 'New water (%)'], ['risk', 'Stress score']]
const MODS = [['ndvi', 'NDVI'], ['rainfall', 'Rainfall'], ['temperature', 'Temperature'], ['flood', 'Flood (estimate)']]

export default function Reports() {
  const [range, setRange] = useDateRange(180)
  const [sort, setSort] = useState({ key: 'risk', dir: -1 })
  const { settings } = useSettings()
  const m = useAllModules(range)
  const rows = useMemo(() => [...m.rows].sort((a, b) => ((a[sort.key] ?? -Infinity) > (b[sort.key] ?? -Infinity) ? 1 : -1) * sort.dir * (sort.key === 'district' ? -1 : 1)), [m.rows, sort])

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="District summary table, CSV downloads with dataset metadata, and a print-ready view.">
        <DataBadge mode={m.mode} />
        <DateRange start={range.start} end={range.end} onChange={setRange} />
        <button className="btn-primary no-print" onClick={() => window.print()}><Printer size={16} />Print / save PDF</button>
      </PageHeader>
      <Card title="Download CSV" icon={Download} className="no-print">
        <div className="flex flex-wrap gap-2">
          {MODS.map(([k, label]) => <a key={k} className="btn-ghost" href={api.csvUrl({ module: k, mode: settings.mode, start: range.start, end: range.end })} download><Download size={16} />{label}</a>)}
        </div>
        <p className="mt-2 text-xs text-faint">Each file starts with comment lines naming the dataset, range, resolution and whether it is DEMO or LIVE data.</p>
      </Card>
      <Card title={`District summary · ${range.start} to ${range.end}`} className="mt-4">
        {m.loading ? <Loading /> : (
          <div className="overflow-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-forest-50 text-xs text-brand"><tr>{COLS.map(([k, l]) => <th key={k} className="p-2"><button className="font-semibold hover:underline" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? -s.dir : -1 }))}>{l}{sort.key === k ? (sort.dir < 0 ? ' ↓' : ' ↑') : ''}</button></th>)}<th className="p-2">Level</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.key} className="border-t border-forest-50"><td className="p-2 font-medium">{r.district}</td><td className="p-2">{fmt(r.ndvi, 2)}</td><td className="p-2">{fmt(r.rainfall_mm, 0)}</td><td className="p-2">{fmt(r.lst_c, 1)}</td><td className="p-2">{fmt(r.flood_pct, 2)}</td><td className="p-2">{fmt(r.risk, 0)}</td>
                  <td className="p-2"><span className="rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: RISK_COLORS[r.riskLabel] }}>{r.riskLabel}</span></td></tr>))}</tbody>
            </table>
          </div>)}
        <p className="mt-3 text-xs text-faint">{RISK_RULES} Flood values are radar estimates over the last 24 days of the range, not official figures.</p>
      </Card>
      <div className="mt-4 grid gap-3 md:grid-cols-2">{[m.ndvi, m.rainfall, m.temperature, m.flood].map((x, i) => x.data && <DataMeta key={i} result={x.data} />)}</div>
    </div>
  )
}
