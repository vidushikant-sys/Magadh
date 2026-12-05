import { useMemo, useState } from 'react'
import { CloudRain } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Async from '../components/Async.jsx'
import BiharMap from '../components/BiharMap.jsx'
import MapLegend from '../components/MapLegend.jsx'
import DataMeta from '../components/DataMeta.jsx'
import { SimpleBars } from '../components/Charts.jsx'
import { DateRange, DistrictSelect } from '../components/Controls.jsx'
import { ErrorBox, Loading } from '../components/StateViews.jsx'
import { useModule } from '../hooks/useModule.js'
import { useBoundaries } from '../hooks/useBoundaries.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { useDistricts } from '../hooks/useDistricts.js'
import { CHART, LAYERS } from '../utils/colors.js'
import { fmt } from '../utils/format.js'

const SEASONS = { 'Winter (Dec–Feb)': [12, 1, 2], 'Pre-monsoon (Mar–May)': [3, 4, 5], 'Monsoon (Jun–Sep)': [6, 7, 8, 9], 'Post-monsoon (Oct–Nov)': [10, 11] }

export default function RainfallAnalytics() {
  const [range, setRange] = useDateRange(365)
  const [district, setDistrict] = useState('')
  const names = useDistricts()
  const state = useModule('rainfall', range)
  const local = useModule('rainfall', { ...range, district }, !!district)
  const b = useBoundaries()
  const layer = LAYERS.rainfall
  const d = state.data
  const trend = district ? local.data?.trend : d?.trend
  const values = useMemo(() => Object.fromEntries((d?.districts || []).map((r) => [r.key, r.rainfall_mm])), [d])
  const sorted = useMemo(() => [...(d?.districts || [])].filter((r) => r.rainfall_mm != null).sort((a, c) => c.rainfall_mm - a.rainfall_mm), [d])
  const seasonal = useMemo(() => Object.entries(SEASONS).map(([name, months]) => {
    const vals = (trend || []).filter((t) => t.value != null && months.includes(new Date(t.date).getMonth() + 1))
    return { name, mm: vals.length ? Math.round(vals.reduce((a, t) => a + t.value, 0)) : null, months: vals.length }
  }).filter((s) => s.months > 0), [trend])

  return (
    <div>
      <PageHeader title="Rainfall Analytics" subtitle="CHIRPS daily rainfall (about 5 km) aggregated by month, season and district.">
        <DistrictSelect districts={names} value={district} onChange={setDistrict} />
        <DateRange start={range.start} end={range.end} onChange={setRange} />
      </PageHeader>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card title={`Monthly rainfall — ${district || 'All Bihar'} (mm)`} icon={CloudRain} className="xl:col-span-2">
          {district && local.loading ? <Loading /> : district && local.error ? <ErrorBox error={local.error} onRetry={local.reload} /> : <Async state={state} minHeight={260}>{() => <SimpleBars data={trend} xKey="label" yKey="value" unit=" mm" name="Rainfall" height={280} />}</Async>}
        </Card>
        <Card title="Seasonal totals in range" icon={CloudRain}>
          <ul className="space-y-2 text-sm">
            {seasonal.length ? seasonal.map((s) => <li key={s.name} className="flex justify-between border-b border-forest-50 pb-1"><span>{s.name}</span><span className="font-semibold">{fmt(s.mm, 0, ' mm')}</span></li>) : <li className="text-faint">Select a longer range to see seasons.</li>}
          </ul>
          <p className="mt-2 text-xs text-faint">Sum of monthly values inside the chosen range; partial seasons are partial totals.</p>
        </Card>
        <Card title="Rainfall map (range total)" icon={CloudRain} className="xl:col-span-2">
          <Async state={state} minHeight={420}>{() => (b.error ? <ErrorBox error={b.error} onRetry={b.reload} /> : b.loading ? <Loading /> : (
            <div className="relative h-[420px]">
              <BiharMap boundaries={b.data} layer={layer} values={values} max={Math.max(1, ...Object.values(values).filter((v) => v != null))} tileUrl={d.tiles?.rainfall} basemap="streets" showLabels={false} formatValue={(v) => `${fmt(v, 0)} mm`} />
              <div className="pointer-events-none absolute bottom-3 left-3 z-[500]"><MapLegend layer={layer} max={Math.max(1, ...Object.values(values).filter((v) => v != null))} /></div>
            </div>))}
          </Async>
        </Card>
        <Card title="Wettest districts" icon={CloudRain}>
          <SimpleBars data={sorted.slice(0, 12)} xKey="district" yKey="rainfall_mm" unit=" mm" horizontal height={420} color={CHART.blue} name="Rainfall" />
        </Card>
      </div>
      <div className="mt-4"><DataMeta result={d} /></div>
    </div>
  )
}
