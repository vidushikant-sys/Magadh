import { useMemo, useState } from 'react'
import { Layers } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import BiharMap from '../components/BiharMap.jsx'
import MapLegend, { FloodTileLegend } from '../components/MapLegend.jsx'
import DistrictPanel from '../components/DistrictPanel.jsx'
import DataMeta from '../components/DataMeta.jsx'
import Notice from '../components/Notice.jsx'
import { DateRange, Segmented } from '../components/Controls.jsx'
import { ErrorBox, Loading } from '../components/StateViews.jsx'
import { useAllModules } from '../hooks/useAllModules.js'
import { useBoundaries } from '../hooks/useBoundaries.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { LAYERS, RISK_COLORS } from '../utils/colors.js'
import { fmt } from '../utils/format.js'

export default function SatelliteMap() {
  const [range, setRange] = useDateRange(120)
  const [layerKey, setLayerKey] = useState('ndvi')
  const [basemap, setBasemap] = useState('satellite')
  const [overlay, setOverlay] = useState('none') // none | data | truecolor
  const [opacity, setOpacity] = useState(0.8)
  const [labels, setLabels] = useState(true)
  const [selected, setSelected] = useState('')
  const m = useAllModules(range)
  const b = useBoundaries()
  const layer = LAYERS[layerKey]
  const source = layer.module ? m[layer.module] : null

  const values = useMemo(() => Object.fromEntries(m.rows.map((r) => [r.key, layerKey === 'risk' ? r.risk : r[layer.field]])), [m.rows, layerKey, layer.field])
  const max = layer.max ?? Math.max(1, ...Object.values(values).filter((v) => v != null))
  const live = m.mode === 'live'
  const tiles = (layerKey === 'risk' ? null : source?.data?.tiles) || {}
  const tileUrl = overlay === 'data' ? tiles[layer.tile] : overlay === 'truecolor' ? m.ndvi.data?.tiles?.truecolor : null
  const selRow = m.rows.find((r) => r.key === selected)
  const unmatched = b.data ? b.data.features.filter((f) => !m.rows.some((r) => r.key === f.properties.key)).length : 0

  return (
    <div>
      <PageHeader title="Bihar Satellite Map" subtitle="District boundaries with satellite basemap, NDVI, flood, rainfall and temperature layers.">
        <DateRange start={range.start} end={range.end} onChange={setRange} />
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr_300px]">
        <div className="space-y-4">
          <Card title="Layers" icon={Layers}>
            <fieldset className="space-y-1.5">
              <legend className="sr-only">Data layer</legend>
              {Object.entries(LAYERS).map(([k, l]) => (
                <label key={k} className="flex cursor-pointer items-center gap-2 text-sm"><input type="radio" name="layer" checked={layerKey === k} onChange={() => setLayerKey(k)} className="accent-forest-600" />{l.label}</label>
              ))}
            </fieldset>
            <div className="mt-3 space-y-2 border-t border-forest-100 pt-3 text-sm">
              <p className="font-semibold text-brand">Basemap</p>
              <Segmented label="Basemap" value={basemap} onChange={setBasemap} options={[{ value: 'satellite', label: 'Satellite' }, { value: 'streets', label: 'Streets' }]} />
              <p className="pt-1 font-semibold text-brand">Earth Engine overlay</p>
              <select className="field w-full" value={overlay} onChange={(e) => setOverlay(e.target.value)} disabled={!live} aria-label="Earth Engine overlay">
                <option value="none">None (district colours only)</option>
                <option value="data">Selected layer (pixel tiles)</option>
                <option value="truecolor">Sentinel-2 true colour</option>
              </select>
              {!live && <p className="text-xs text-faint">Pixel overlays need live mode (Earth Engine).</p>}
              <label className="flex items-center gap-2">Opacity<input type="range" min="0.2" max="1" step="0.05" value={opacity} onChange={(e) => setOpacity(+e.target.value)} className="flex-1 accent-forest-600" /></label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} className="accent-forest-600" />District names</label>
            </div>
          </Card>
          <Card title="District" icon={Layers}>
            <select className="field w-full" value={selected} onChange={(e) => setSelected(e.target.value)} aria-label="Zoom to district" disabled={!b.data}>
              <option value="">Zoom to all Bihar</option>
              {(b.data?.features || []).map((f) => f.properties).sort((x, y) => x.district.localeCompare(y.district)).map((p) => <option key={p.key} value={p.key}>{p.district}</option>)}
            </select>
          </Card>
        </div>

        <div className="min-w-0 space-y-3">
          {b.error ? <ErrorBox error={b.error} onRetry={b.reload} /> : b.loading ? <Loading label="Loading district boundaries…" /> : (
            <div className="relative h-[560px] overflow-hidden rounded-xl border border-forest-100">
              <BiharMap boundaries={b.data} layer={layer} values={values} max={max} tileUrl={tileUrl} tileOpacity={opacity} basemap={basemap}
                selectedKey={selected} onSelect={setSelected} showLabels={labels} formatValue={(v) => `${fmt(v, layer.digits)}${layer.unit}`}
                riskColor={layerKey === 'risk' ? (v) => (v == null ? '#b8bec6' : RISK_COLORS[v < 25 ? 'Low' : v < 50 ? 'Moderate' : v < 75 ? 'High' : 'Very high']) : undefined} />
              <div className="pointer-events-none absolute bottom-3 left-3 z-[500]"><MapLegend layer={layer} max={max} tileLegend={layerKey === 'flood' && tileUrl ? <FloodTileLegend /> : null} /></div>
              {m.loading && <div className="absolute right-3 top-3 z-[500] rounded-lg bg-surface/95 px-3 py-1.5 text-xs shadow"><Loading label="Updating layers…" className="!py-0" /></div>}
            </div>
          )}
          {unmatched > 0 && !m.loading && <Notice kind="warn" title={`${unmatched} boundary polygon(s) have no matching data row`}>District names differ between the boundary file and the data source; they are drawn grey.</Notice>}
          {layerKey === 'flood' && <Notice kind="warn" title="Estimated flood extent">Radar-derived estimate over the last 24 days up to the end date. Not an officially confirmed flood map.</Notice>}
          {source?.error && <ErrorBox error={source.error} onRetry={source.reload} />}
          {source?.data && <DataMeta result={source.data} />}
        </div>

        <Card title="District information"><DistrictPanel row={selRow} onClose={() => setSelected('')} demo={m.mode === 'demo'} /></Card>
      </div>
    </div>
  )
}
