import { useMemo, useState } from 'react'
import { Waves } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Async from '../components/Async.jsx'
import BiharMap from '../components/BiharMap.jsx'
import MapLegend, { FloodTileLegend } from '../components/MapLegend.jsx'
import DataMeta from '../components/DataMeta.jsx'
import Notice from '../components/Notice.jsx'
import { SimpleBars } from '../components/Charts.jsx'
import { DateRange } from '../components/Controls.jsx'
import { ErrorBox, Loading } from '../components/StateViews.jsx'
import { useModule } from '../hooks/useModule.js'
import { useBoundaries } from '../hooks/useBoundaries.js'
import { useApi } from '../hooks/useApi.js'
import { useSettings } from '../hooks/useSettings.jsx'
import { api } from '../services/api.js'
import { LAYERS, RISK_COLORS } from '../utils/colors.js'
import { daysAgo, fmt } from '../utils/format.js'

export default function FloodIntelligence() {
  const [range, setRange] = useState({ start: daysAgo(24), end: daysAgo(0) })
  const [selected, setSelected] = useState('')
  const { settings } = useSettings()
  const flood = useModule('flood', range)
  const hist = useApi(() => api.floodHistory(settings.mode), [settings.mode])
  const b = useBoundaries()
  const layer = LAYERS.flood
  const d = flood.data
  const values = useMemo(() => Object.fromEntries((d?.districts || []).map((r) => [r.key, r.flood_pct])), [d])
  const table = useMemo(() => [...(d?.districts || [])].sort((a, c) => (c.flood_pct ?? -1) - (a.flood_pct ?? -1)), [d])
  const live = d?.mode === 'live'
  const map = (url, extra = {}) => b.error ? <ErrorBox error={b.error} onRetry={b.reload} /> : b.loading ? <Loading /> : (
    <div className="relative h-[340px]"><BiharMap boundaries={b.data} layer={layer} values={values} basemap="satellite" showLabels={false} tileUrl={url} {...extra} /></div>)

  return (
    <div>
      <PageHeader title="Flood & Waterlogging Intelligence" subtitle="Sentinel-1 radar water detection: event window compared with the 60 days before it.">
        <DateRange start={range.start} end={range.end} onChange={setRange} label="Event window" />
      </PageHeader>
      <Notice kind="warn" title="Satellite estimate, not an official flood map">
        Extents below are estimated from radar backscatter and can miss flooding under dense vegetation or in cities, and can wrongly flag smooth surfaces. They are not officially confirmed. For warnings and relief, follow Bihar State Disaster Management Authority and district administration notices.
      </Notice>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Before (reference window)" icon={Waves}>{flood.loading ? <Loading /> : flood.error ? <ErrorBox error={flood.error} onRetry={flood.reload} /> : map(d.tiles?.before, { values: {}, layer: { ...layer, stops: ['#b8bec6', '#b8bec6'] } })}
          {d?.event?.before && <p className="mt-1 text-xs text-faint">Sentinel-1 VV, {d.event.before.start} to {d.event.before.end} ({d.event.before.scenes} scenes)</p>}</Card>
        <Card title="After (event window)" icon={Waves}>{flood.loading ? <Loading /> : flood.error ? null : map(d.tiles?.after, { values: {}, layer: { ...layer, stops: ['#b8bec6', '#b8bec6'] } })}
          {d?.event?.after && <p className="mt-1 text-xs text-faint">Sentinel-1 VV, {d.event.after.start} to {d.event.after.end} ({d.event.after.scenes} scenes)</p>}</Card>
        {d && !live && <div className="lg:col-span-2"><Notice title="Before/after radar imagery needs live mode">Demo mode has no satellite imagery, so these two panels show only boundaries. Switch to live mode to see Sentinel-1 backscatter for both windows.</Notice></div>}

        <Card title="Estimated water extent" icon={Waves} className="lg:col-span-2">
          <Async state={flood} minHeight={420}>{() => (
            <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
              <div className="relative h-[420px]">
                {b.data && <BiharMap boundaries={b.data} layer={layer} values={values} basemap="satellite" selectedKey={selected} onSelect={setSelected} showLabels={false} tileUrl={d.tiles?.flood} formatValue={(v) => `${fmt(v, 2)}% flooded`} />}
                <div className="pointer-events-none absolute bottom-3 left-3 z-[500]"><MapLegend layer={layer} tileLegend={d.tiles?.flood ? <FloodTileLegend /> : null} /></div>
              </div>
              <div className="rounded-xl border border-forest-100 bg-forest-50/50 p-3 text-sm">
                <p className="font-display font-bold text-brand">Risk classification</p>
                <p className="mt-1 text-xs text-muted">Share of district area newly covered by water (estimate):</p>
                <ul className="mt-2 space-y-1 text-xs">
                  {[['Low', '< 1%'], ['Moderate', '1–3%'], ['High', '3–8%'], ['Very high', '≥ 8%']].map(([k, r]) => <li key={k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: RISK_COLORS[k] }} />{k}: {r}</li>)}
                </ul>
                <p className="mt-3 text-xs text-muted">Permanent water (rivers, ponds, JRC seasonality ≥ 10 months) is excluded from “newly inundated”.</p>
              </div>
            </div>)}
          </Async>
        </Card>

        <Card title="District-wise affected area (estimate)" icon={Waves} className="lg:col-span-2">
          {flood.loading ? <Loading /> : (
            <div className="grid gap-4 xl:grid-cols-2">
              <SimpleBars data={table.filter((r) => r.flood_pct != null).slice(0, 15)} xKey="district" yKey="flood_pct" unit="%" horizontal height={380}
                colorBy={(r) => RISK_COLORS[r.class]} name="Newly inundated share" />
              <div className="max-h-[380px] overflow-auto rounded-xl border border-forest-100">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-forest-50 text-xs text-brand"><tr><th className="p-2">District</th><th className="p-2">New water (km²)</th><th className="p-2">% area</th><th className="p-2">Class</th></tr></thead>
                  <tbody>{table.map((r) => (
                    <tr key={r.key} className="border-t border-forest-50 hover:bg-forest-50/50"><td className="p-2 font-medium">{r.district}</td><td className="p-2">{fmt(r.flooded_km2, 1)}</td><td className="p-2">{fmt(r.flood_pct, 2)}</td>
                      <td className="p-2"><span className="rounded-full px-2 py-0.5 text-xs font-bold text-white" style={{ background: RISK_COLORS[r.class] }}>{r.class}</span></td></tr>))}
                  </tbody>
                </table>
              </div>
            </div>)}
        </Card>

        <Card title="Historical comparison (monsoon surface water)" icon={Waves} className="lg:col-span-2">
          <Async state={hist} minHeight={260}>{(h) => (<>
            <SimpleBars data={h.series} xKey="year" yKey="water_pct" unit="% of Bihar" color="#2b7bd1" name="Surface water outside permanent water" />
            <p className="mt-1 text-xs text-faint">{h.meta.note}</p></>)}
          </Async>
        </Card>
      </div>
      <div className="mt-4"><DataMeta result={d} /></div>
    </div>
  )
}
