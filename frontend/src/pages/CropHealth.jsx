import { useMemo, useState } from 'react'
import { Leaf, Sprout } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Async from '../components/Async.jsx'
import BiharMap from '../components/BiharMap.jsx'
import MapLegend from '../components/MapLegend.jsx'
import DataMeta from '../components/DataMeta.jsx'
import Notice from '../components/Notice.jsx'
import { Donut, SimpleBars, TrendChart } from '../components/Charts.jsx'
import { DateRange, DistrictSelect, Segmented } from '../components/Controls.jsx'
import { ErrorBox, Loading } from '../components/StateViews.jsx'
import { useModule } from '../hooks/useModule.js'
import { useBoundaries } from '../hooks/useBoundaries.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { useDistricts } from '../hooks/useDistricts.js'
import { CHART, LAYERS, NDVI_CLASSES } from '../utils/colors.js'
import { fmt } from '../utils/format.js'
import { ndviClass } from '../utils/risk.js'

const INTERPRET = {
  'Low greenness': 'Sparse or little green vegetation: fallow land, newly sown fields, harvested fields, stressed crop, or sandy/water-affected ground. Check on the ground before drawing conclusions.',
  'Moderate greenness': 'Early crop stages, thin canopy, or mixed fields. Common just after sowing or approaching harvest.',
  'Good greenness': 'Healthy, actively growing green cover is typical.',
  'Dense greenness': 'Very dense green canopy at peak growth (e.g. mid-season paddy, sugarcane, orchards).',
}

export default function CropHealth() {
  const [range, setRange] = useDateRange(180)
  const [district, setDistrict] = useState('')
  const [overlay, setOverlay] = useState('colors')
  const names = useDistricts()
  const state = useModule('ndvi', range)
  const local = useModule('ndvi', { ...range, district }, !!district)
  const b = useBoundaries()
  const layer = LAYERS.ndvi
  const d = state.data
  const values = useMemo(() => Object.fromEntries((d?.districts || []).map((r) => [r.key, r.ndvi])), [d])
  const sorted = useMemo(() => [...(d?.districts || [])].filter((r) => r.ndvi != null).sort((a, c) => c.ndvi - a.ndvi), [d])
  const counts = NDVI_CLASSES.map((c) => ({ name: c.name, color: c.color, value: (d?.districts || []).filter((r) => r.class === c.name).length }))
  const trend = district ? local.data?.trend : d?.trend
  const selRow = d?.districts.find((r) => r.district.toLowerCase() === district.toLowerCase())
  const lastVal = [...(trend || [])].reverse().find((t) => t.value != null)?.value

  return (
    <div>
      <PageHeader title="Crop Health Monitoring" subtitle="Vegetation greenness (NDVI) from Sentinel-2, cloud-masked and composited over your date range.">
        <DistrictSelect districts={names} value={district} onChange={setDistrict} />
        <DateRange start={range.start} end={range.end} onChange={setRange} />
      </PageHeader>
      <Notice kind="warn" title="What NDVI can and cannot tell you">
        NDVI measures how green the vegetation looks from space. It is not a diagnosis: it cannot identify a specific crop disease, pest or nutrient problem. Use it to spot where fields look unusual, then inspect on the ground or ask your Krishi Vigyan Kendra.
      </Notice>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="NDVI map" icon={Leaf} className="xl:col-span-2"
          right={<Segmented label="Map style" value={overlay} onChange={setOverlay} options={[{ value: 'colors', label: 'District mean' }, { value: 'pixels', label: 'Pixels (live)' }, { value: 'rgb', label: 'True colour (live)' }]} />}>
          <Async state={state} minHeight={460}>{() => (b.error ? <ErrorBox error={b.error} onRetry={b.reload} /> : b.loading ? <Loading /> : (
            <div className="relative h-[460px]">
              <BiharMap boundaries={b.data} layer={layer} values={values} basemap="satellite" showLabels={false} formatValue={(v) => fmt(v, 2)}
                tileUrl={overlay === 'pixels' ? d.tiles?.ndvi : overlay === 'rgb' ? d.tiles?.truecolor : null} selectedKey={district ? d.districts.find((r) => r.district === district)?.key : ''} />
              <div className="pointer-events-none absolute bottom-3 left-3 z-[500]"><MapLegend layer={layer} /></div>
            </div>))}
          </Async>
          {d?.mode === 'demo' && overlay !== 'colors' && <p className="mt-2 text-xs text-amber-800 dark:text-amber-200">Pixel layers are available only in live mode.</p>}
        </Card>
        <Card title="Crop health distribution" icon={Sprout}>
          <Async state={state} minHeight={230}>{() => <Donut data={counts} />}</Async>
          <ul className="mt-2 space-y-1 text-xs text-muted">{NDVI_CLASSES.map((c) => <li key={c.name} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />{c.name} ({c.range})</li>)}</ul>
        </Card>
        <Card title={`NDVI trend — ${district || 'All Bihar'}`} icon={Leaf} className="xl:col-span-2">
          {district && local.loading ? <Loading /> : district && local.error ? <ErrorBox error={local.error} onRetry={local.reload} /> : <TrendChart data={trend} color={CHART.green} domain={[0, 1]} name="NDVI" />}
        </Card>
        <Card title="Interpretation" icon={Sprout}>
          {lastVal == null ? <p className="text-sm text-faint">No valid NDVI in this range.</p> : (
            <div className="space-y-2 text-sm">
              <p><span className="font-display text-2xl font-bold text-brand">{fmt(lastVal, 2)}</span> <span className="text-muted">latest monthly NDVI</span></p>
              <p className="font-semibold text-brand">{ndviClass(lastVal)}</p>
              <p className="text-muted">{INTERPRET[ndviClass(lastVal)]}</p>
              {selRow && <p className="text-xs text-faint">Range composite for {selRow.district}: {fmt(selRow.ndvi, 2)} ({selRow.class}).</p>}
            </div>)}
        </Card>
        <Card title="District-wise vegetation comparison" icon={Leaf} className="xl:col-span-3">
          <SimpleBars data={sorted} xKey="district" yKey="ndvi" height={320} colorBy={(r) => NDVI_CLASSES.find((c) => c.name === r.class)?.color || CHART.green} name="NDVI" />
          <p className="mt-1 text-xs text-faint">Districts without valid cloud-free pixels are omitted rather than estimated.</p>
        </Card>
      </div>
      <div className="mt-4"><DataMeta result={d} /></div>
    </div>
  )
}
