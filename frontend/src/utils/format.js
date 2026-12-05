export const fmt = (v, d = 0, unit = '') => (v === null || v === undefined || Number.isNaN(v) ? 'No data' : `${Number(v).toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d })}${unit}`)
export const mean = (arr) => { const a = arr.filter((v) => v !== null && v !== undefined); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null }
export const sum = (arr) => { const a = arr.filter((v) => v !== null && v !== undefined); return a.length ? a.reduce((x, y) => x + y, 0) : null }
export const iso = (d) => d.toISOString().slice(0, 10)
export const daysAgo = (n) => iso(new Date(Date.now() - n * 864e5))
export const keyOf = (name) => String(name || '').toLowerCase().replace(/[^a-z]/g, '')
