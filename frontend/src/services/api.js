// All backend calls live here. The browser never sees API keys - Gemini and Earth Engine are called by the backend.
const BASE = import.meta.env.VITE_API_BASE || ''

export class ApiError extends Error {
  constructor(message, hint, status) { super(message); this.hint = hint; this.status = status }
}

async function request(path, options) {
  let res
  try { res = await fetch(`${BASE}${path}`, options) } catch {
    throw new ApiError('Cannot reach the backend.', 'Start it with: cd backend && uvicorn app.main:app --reload --port 8000', 0)
  }
  let body = null
  try { body = await res.json() } catch { /* non-JSON */ }
  if (!res.ok) throw new ApiError(body?.error || `Request failed (${res.status})`, body?.hint || '', res.status)
  return body
}

const qs = (o) => {
  const p = new URLSearchParams()
  Object.entries(o).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '' && v !== 'default') p.set(k, v) })
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const api = {
  health: () => request('/api/health'),
  boundaries: () => request('/api/boundaries'),
  districts: () => request('/api/districts'),
  module: (name, params) => request(`/api/${name}${qs(params)}`),
  floodHistory: (mode) => request(`/api/flood/history${qs({ mode })}`),
  chat: (payload) => request('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
  cropDoctor: (payload) => request('/api/crop-doctor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
  csvUrl: (params) => `${BASE}/api/reports/csv${qs(params)}`,
}
