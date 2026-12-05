import { useMemo, useState } from 'react'
import { Thermometer } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Async from '../components/Async.jsx'
import BiharMap from '../components/BiharMap.jsx'
import MapLegend from '../components/MapLegend.jsx'
import DataMeta from '../components/DataMeta.jsx'
import Notice from '../components/Notice.jsx'
import { SimpleBars, TrendChart } from '../components/Charts.jsx'
import { DateRange, DistrictSelect } from '../components/Controls.jsx'
import { ErrorBox, Loading } from '../components/StateViews.jsx'
import { useModule } from '../hooks/useModule.js'
import { useBoundaries } from '../hooks/useBoundaries.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { useDistricts } from '../hooks/useDistricts.js'
import { CHART, LAYERS, ramp, LST_STOPS } from '../utils/colors.js'
import { fmt } from '../utils/format.js'

export default function TemperatureMonitoring() {
  const [range, setRange] = useDateRange(365)
  const [district, setDistrict] = useState('')
  const names = useDistricts()
  const state = useModule('temperature', range)
  const local = useModule('temperature', { ...range, district }, !!district)
  const b = useBoundaries()
  const layer = LAYERS.temperature
  const d = state.data
  const trend = district ? local.data?.trend : d?.trend
  const values = useMemo(() => Object.fromEntries((d?.districts || []).map((r) => [r.key, r.lst_c])), [d])
  const sorted = useMemo(() => [...(d?.districts || [])].filter((r) => r.lst_c != null).sort((a, c) => c.lst_c - a.lst_c), [d])

  return (
    <div>
      <PageHeader title="Temperature Monitoring" subtitle="MODIS Terra daytime land surface temperature (1 km, 8-day composites).">
        <DistrictSelect districts={names} value={district} onChange={setDistrict} />
        <DateRange start={range.start} end={range.end} onChange={setRange} />
      </PageHeader>
      <Notice title="Surface temperature is not air temperature">Land surface temperature is what the ground and canopy radiate at satellite overpass time (about 10:30 am). It is usually higher than the air temperature reported by weather stations.</Notice>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title={`Temperature trend — ${district || 'All Bihar'} (°C)`} icon={Thermometer} className="xl:col-span-2">
          {district && local.loading ? <Loading /> : district && local.error ? <ErrorBox error={local.error} onRetry={local.reload} /> : <Async state={state} minHeight={260}>{() => <TrendChart data={trend} color={CHART.saffron} unit=" °C" height={280} name="LST" />}</Async>}
        </Card>
        <Card title="Hottest districts (range mean)" icon={Thermometer}>
          <SimpleBars data={sorted.slice(0, 12)} xKey="district" yKey="lst_c" unit=" °C" horizontal height={300} colorBy={(r) => ramp(LST_STOPS, (r.lst_c - 15) / 30)} name="LST" />
        </Card>
        <Card title="Thermal map" icon={Thermometer} className="xl:col-span-3">
          <Async state={state} minHeight={440}>{() => (b.error ? <ErrorBox error={b.error} onRetry={b.reload} /> : b.loading ? <Loading /> : (
            <div className="relative h-[440px]">
              <BiharMap boundaries={b.data} layer={layer} values={values} tileUrl={d.tiles?.lst} basemap="streets" showLabels={false} formatValue={(v) => `${fmt(v, 1)} °C`} />
              <div className="pointer-events-none absolute bottom-3 left-3 z-[500]"><MapLegend layer={layer} /></div>
            </div>))}
          </Async>
        </Card>
      </div>
      <div className="mt-4"><DataMeta result={d} /></div>
    </div>
  )
}
