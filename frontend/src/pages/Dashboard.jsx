import { Link } from 'react-router-dom'
import { ArrowRight, CloudRain, Droplets, Leaf, MapPinned, Satellite, Sprout, Stethoscope, Waves, Wheat } from 'lucide-react'
import Card from '../components/Card.jsx'
import StatCard from '../components/StatCard.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Hero from '../components/Hero.jsx'
import { Donut, SimpleBars, TrendChart } from '../components/Charts.jsx'
import { DateRange } from '../components/Controls.jsx'
import DataBadge from '../components/DataBadge.jsx'
import Async from '../components/Async.jsx'
import BiharMap from '../components/BiharMap.jsx'
import MapLegend, { RiskLegend } from '../components/MapLegend.jsx'
import { ErrorBox, Loading } from '../components/StateViews.jsx'
import { useAllModules } from '../hooks/useAllModules.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { useBoundaries } from '../hooks/useBoundaries.js'
import { useDistricts } from '../hooks/useDistricts.js'
import { CHART, LAYERS, NDVI_CLASSES, RISK_COLORS } from '../utils/colors.js'
import { fmt, mean, sum } from '../utils/format.js'
import { ndviClass } from '../utils/risk.js'

export default function Dashboard() {
  const [range, setRange] = useDateRange(180)
  const m = useAllModules(range)
  const b = useBoundaries()
  const districtNames = useDistricts()

  const avgNdvi = mean((m.ndvi.data?.districts || []).map((d) => d.ndvi))
  const cropArea = sum((m.ndvi.data?.districts || []).map((d) => d.cropland_km2))
  const rain = mean((m.rainfall.data?.districts || []).map((d) => d.rainfall_mm))
  const flooded = (m.flood.data?.districts || [])
  const highFlood = flooded.filter((d) => d.class === 'High' || d.class === 'Very high').length
  const floodKm2 = sum(flooded.map((d) => d.flooded_km2))
  const dates = [m.ndvi, m.rainfall, m.temperature, m.flood].map((x) => x.data?.meta?.observation_date).filter(Boolean).sort()
  const latest = dates.length ? dates[dates.length - 1] : null

  const classCounts = NDVI_CLASSES.map((c) => ({ name: c.name, color: c.color, value: (m.ndvi.data?.districts || []).filter((d) => d.class === c.name).length }))
  const top = [...m.rows].filter((r) => r.risk != null).sort((a, b2) => b2.risk - a.risk).slice(0, 12)
  const values = Object.fromEntries(m.rows.map((r) => [r.key, r.risk ?? null]))
  const riskLayer = LAYERS.risk

  return (
    <div>
      <Hero />
      <Link to="/doctor" className="card mt-4 flex items-center gap-3 border-saffron-400 p-4 transition-colors hover:bg-saffron-50">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-forest-700 text-white"><Stethoscope size={22} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-base font-bold text-brand">Crop Doctor: is your crop sick?</span>
          <span className="block text-sm text-muted">Take a photo or tick what you see. Light on data, works offline, and never suggests chemical doses.</span>
        </span>
        <ArrowRight size={20} className="shrink-0 text-brand" />
      </Link>
      <PageHeader title="Dashboard" subtitle="Bihar-wide view of vegetation, rain, heat and flood indicators from Sentinel, CHIRPS and MODIS.">
        <DataBadge mode={m.mode} />
        <DateRange start={range.start} end={range.end} onChange={setRange} />
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={MapPinned} label="Districts monitored" value={m.ndvi.data ? fmt(m.ndvi.data.districts.length) : fmt(districtNames.length || null)} sub="Statewide coverage" loading={m.ndvi.loading} />
        <StatCard icon={Wheat} tone="saffron" label="Agricultural area monitored" value={fmt(cropArea, 0, ' km²')} sub={m.ndvi.data?.mode === 'live' ? 'ESA WorldCover 2021 cropland' : 'Demo estimate'} loading={m.ndvi.loading} />
        <StatCard icon={Leaf} label="Average vegetation health" value={fmt(avgNdvi, 2)} sub={avgNdvi == null ? 'NDVI unavailable' : `NDVI · ${ndviClass(avgNdvi)}`} loading={m.ndvi.loading} />
        <StatCard icon={CloudRain} tone="blue" label="Rainfall in range (district mean)" value={fmt(rain, 0, ' mm')} sub="CHIRPS accumulated rainfall" loading={m.rainfall.loading} />
        <StatCard icon={Waves} tone="red" label="Districts with high flood estimate" value={m.flood.error ? 'Unavailable' : `${highFlood} of ${flooded.length || '–'}`} sub={m.flood.data ? `≈ ${fmt(floodKm2, 0)} km² newly inundated (estimate)` : 'Sentinel-1 radar estimate'} loading={m.flood.loading} />
        <StatCard icon={Satellite} label="Latest satellite observation" value={latest || (m.loading ? '…' : 'n/a')} sub={m.mode === 'demo' ? 'Demo mode: no real observation' : 'Most recent across datasets'} loading={false} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="Agricultural stress map" icon={MapPinned} className="xl:col-span-2" right={<Link to="/map" className="btn-ghost !py-1 text-xs">Open full map</Link>}>
          {b.error ? <ErrorBox error={b.error} onRetry={b.reload} /> : b.loading || m.loading ? <Loading label="Loading map…" minHeight={380} /> : (
            <div className="relative h-[380px]">
              <BiharMap boundaries={b.data} layer={riskLayer} values={values} showLabels={false} basemap="streets"
                formatValue={(v) => `${v}/100`} riskColor={(v) => (v == null ? '#b8bec6' : RISK_COLORS[v < 25 ? 'Low' : v < 50 ? 'Moderate' : v < 75 ? 'High' : 'Very high'])} />
              <div className="pointer-events-none absolute bottom-3 left-3 z-[500]"><MapLegend layer={riskLayer} tileLegend={<RiskLegend />} /></div>
            </div>
          )}
        </Card>
        <Card title="Crop health distribution" icon={Sprout}>
          <Async state={m.ndvi} minHeight={230}>{() => <Donut data={classCounts} />}</Async>
          <p className="mt-1 text-xs text-faint">Districts grouped by NDVI greenness. NDVI shows greenness, not disease.</p>
        </Card>

        <Card title="NDVI vegetation trend" icon={Leaf}>
          <Async state={m.ndvi} minHeight={240}>{(d) => <TrendChart data={d.trend} color={CHART.green} domain={[0, 1]} name="NDVI" />}</Async>
        </Card>
        <Card title="Monthly rainfall (mm)" icon={Droplets}>
          <Async state={m.rainfall} minHeight={240}>{(d) => <SimpleBars data={d.trend} xKey="label" yKey="value" unit=" mm" name="Rainfall" />}</Async>
        </Card>
        <Card title="Temperature trend (°C, daytime LST)" icon={Satellite}>
          <Async state={m.temperature} minHeight={240}>{(d) => <TrendChart data={d.trend} color={CHART.saffron} unit=" °C" name="LST" />}</Async>
        </Card>

        <Card title="District agricultural stress (top 12)" icon={Waves} className="xl:col-span-3">
          {m.loading ? <Loading /> : <SimpleBars data={top} xKey="district" yKey="risk" colorBy={(r) => RISK_COLORS[r.riskLabel]} unit="/100" name="Stress score" />}
          <p className="mt-1 text-xs text-faint">Score rules: 45% flood share + 35% low greenness + 20% heat. Flood share is a satellite estimate, not an official flood record.</p>
        </Card>
      </div>
    </div>
  )
}
