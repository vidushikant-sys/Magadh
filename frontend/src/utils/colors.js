// Colour scales + legends for each map/chart variable. Colours are shared by map, legend and tables.
const lerp = (a, b, t) => a + (b - a) * t
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export function ramp(stops, t) {
  const x = Math.max(0, Math.min(1, t)) * (stops.length - 1)
  const i = Math.min(Math.floor(x), stops.length - 2)
  const [a, b] = [hex(stops[i]), hex(stops[i + 1])]
  const f = x - i
  return `rgb(${a.map((v, k) => Math.round(lerp(v, b[k], f))).join(',')})`
}

export const NDVI_STOPS = ['#a50026', '#f46d43', '#fee08b', '#a6d96a', '#1a9850', '#006837']
export const RAIN_STOPS = ['#eff6ff', '#93c5fd', '#3b82f6', '#1e40af', '#172554']
export const LST_STOPS = ['#313695', '#74add1', '#fee090', '#f46d43', '#a50026']
export const RISK_COLORS = { Low: '#2e9e44', Moderate: '#f2c230', High: '#f58220', 'Very high': '#d7263d', 'No data': '#b8bec6' }

export const LAYERS = {
  ndvi: { label: 'NDVI (vegetation greenness)', module: 'ndvi', field: 'ndvi', min: 0.1, max: 0.85, stops: NDVI_STOPS, unit: '', digits: 2, tile: 'ndvi' },
  flood: { label: 'Flood / waterlogging estimate', module: 'flood', field: 'flood_pct', min: 0, max: 10, stops: ['#eff6ff', '#fda4af', '#e11d48', '#881337'], unit: '% of district', digits: 1, tile: 'flood' },
  rainfall: { label: 'Rainfall', module: 'rainfall', field: 'rainfall_mm', min: 0, max: null, stops: RAIN_STOPS, unit: ' mm', digits: 0, tile: 'rainfall' },
  temperature: { label: 'Land surface temperature', module: 'temperature', field: 'lst_c', min: 15, max: 45, stops: LST_STOPS, unit: ' °C', digits: 1, tile: 'lst' },
  risk: { label: 'Agricultural stress (composite)', module: null, field: 'risk', min: 0, max: 100, stops: ['#2e9e44', '#f2c230', '#f58220', '#d7263d'], unit: '/100', digits: 0, tile: null },
}

export const NDVI_CLASSES = [
  { name: 'Low greenness', range: '< 0.3', color: '#d73027' },
  { name: 'Moderate greenness', range: '0.3 – 0.5', color: '#fdae61' },
  { name: 'Good greenness', range: '0.5 – 0.7', color: '#66bd63' },
  { name: 'Dense greenness', range: '> 0.7', color: '#006837' },
]
export const CHART = { green: '#2f7d3b', saffron: '#f58220', blue: '#2b7bd1', red: '#d7263d', grid: '#e4ece5' }
