import { useEffect, useMemo } from 'react'
import L from 'leaflet'
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet'
import { ramp } from '../utils/colors.js'

export const BASEMAPS = {
  satellite: { name: 'Satellite basemap', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attr: 'Imagery © Esri, Maxar, Earthstar Geographics' },
  streets: { name: 'Street map', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attr: '© OpenStreetMap contributors' },
}
const NO_DATA = '#b8bec6'

function Controller({ data, selectedKey }) {
  const map = useMap()
  const bounds = useMemo(() => (data ? L.geoJSON(data).getBounds() : null), [data])
  useEffect(() => { if (bounds?.isValid()) map.fitBounds(bounds, { padding: [10, 10] }) }, [bounds, map])
  useEffect(() => {
    if (!data) return
    if (!selectedKey) { if (bounds?.isValid()) map.flyToBounds(bounds, { padding: [10, 10], duration: 0.6 }); return }
    const f = data.features.find((x) => x.properties.key === selectedKey)
    if (f) map.flyToBounds(L.geoJSON(f).getBounds(), { padding: [30, 30], duration: 0.6, maxZoom: 10 })
  }, [selectedKey]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

export default function BiharMap({ boundaries, layer, values, max, tileUrl, tileOpacity = 0.85, basemap = 'satellite', selectedKey, onSelect, showLabels = true, fillOpacity = 0.55, formatValue, height = '100%', riskColor }) {
  const style = (feature) => {
    const key = feature.properties.key
    const v = values?.[key]
    const hi = layer.max ?? max ?? 1
    const color = riskColor ? riskColor(v) : (v === null || v === undefined ? NO_DATA : ramp(layer.stops, (v - layer.min) / (hi - layer.min || 1)))
    const sel = key === selectedKey
    return { color: sel ? '#f58220' : '#ffffff', weight: sel ? 3 : 1, fillColor: color, fillOpacity: tileUrl ? 0.12 : fillOpacity }
  }
  const onEach = (feature, lyr) => {
    const { district, key } = feature.properties
    const v = values?.[key]
    lyr.bindTooltip(`${district}${v === undefined ? '' : ` — ${v === null ? 'No data' : formatValue ? formatValue(v) : v}`}`, { sticky: true })
    if (showLabels) lyr.bindTooltip(district, { permanent: true, direction: 'center', className: '!bg-transparent !border-0 !shadow-none !text-[10px] !font-semibold !text-white [text-shadow:0_0_3px_#000]', opacity: 1 })
    lyr.on('click', () => onSelect?.(key === selectedKey ? '' : key))
    lyr.on('mouseover', () => lyr.setStyle({ weight: 2.5 }))
    lyr.on('mouseout', () => lyr.setStyle(style(feature)))
  }
  const b = BASEMAPS[basemap]
  const version = `${layer?.label}|${selectedKey}|${showLabels}|${tileUrl ? 1 : 0}|${boundaries?.features?.length}|${values ? Object.keys(values).length : 0}|${values ? Object.values(values).join(',').length : 0}`
  return (
    <MapContainer center={[25.8, 85.6]} zoom={7} style={{ height, width: '100%' }} className="rounded-xl" scrollWheelZoom minZoom={6}>
      <TileLayer key={basemap} url={b.url} attribution={b.attr} className={basemap === 'streets' ? 'streets-tiles' : ''} />
      {tileUrl && <TileLayer key={tileUrl} url={tileUrl} opacity={tileOpacity} attribution="Google Earth Engine" />}
      {boundaries && <GeoJSON key={version} data={boundaries} style={style} onEachFeature={onEach} />}
      <Controller data={boundaries} selectedKey={selectedKey} />
    </MapContainer>
  )
}
