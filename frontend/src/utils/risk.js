// Mirrors backend/app/utils/risk.py so rules shown in the UI match the server's rules.
export const ndviClass = (v) => (v == null ? 'No data' : v < 0.3 ? 'Low greenness' : v < 0.5 ? 'Moderate greenness' : v < 0.7 ? 'Good greenness' : 'Dense greenness')

export function compositeRisk(ndvi, floodPct, lst) {
  const parts = []
  if (floodPct != null) parts.push([Math.min(floodPct / 10, 1) * 100, 0.45])
  if (ndvi != null) parts.push([Math.max(0, Math.min((0.7 - ndvi) / 0.5, 1)) * 100, 0.35])
  if (lst != null) parts.push([Math.max(0, Math.min((lst - 30) / 12, 1)) * 100, 0.2])
  if (!parts.length) return null
  const w = parts.reduce((a, [, x]) => a + x, 0)
  return Math.round((parts.reduce((a, [v, x]) => a + v * x, 0) / w) * 10) / 10
}
export const riskLabel = (s) => (s == null ? 'No data' : s < 25 ? 'Low' : s < 50 ? 'Moderate' : s < 75 ? 'High' : 'Very high')
export const RISK_RULES = 'Stress score 0–100 = 45% flood share + 35% low greenness (NDVI below 0.7) + 20% heat (land surface temperature above 30 °C). Missing inputs are skipped.'

/** Joins module rows by district key and returns [{district,key,ndvi,flood_pct,lst_c,rainfall_mm,risk,riskLabel}] */
export function joinDistricts({ ndvi, flood, temperature, rainfall }) {
  const map = new Map()
  const add = (rows, pick) => (rows || []).forEach((r) => { const m = map.get(r.key) || { district: r.district, key: r.key }; Object.assign(m, pick(r)); map.set(r.key, m) })
  add(ndvi?.districts, (r) => ({ ndvi: r.ndvi, cropland_km2: r.cropland_km2 }))
  add(flood?.districts, (r) => ({ flood_pct: r.flood_pct, flooded_km2: r.flooded_km2, flood_class: r.class }))
  add(temperature?.districts, (r) => ({ lst_c: r.lst_c }))
  add(rainfall?.districts, (r) => ({ rainfall_mm: r.rainfall_mm }))
  return [...map.values()].map((m) => { const risk = compositeRisk(m.ndvi, m.flood_pct, m.lst_c); return { ...m, risk, riskLabel: riskLabel(risk) } })
}
