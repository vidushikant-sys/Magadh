// Saved crop checks live ON THE PHONE (IndexedDB), so they survive a lost connection and a closed browser.
// A check made offline is stored as "queued" and sent automatically when the network returns.
// If IndexedDB is blocked (private mode), an in-memory Map keeps the page working for this session.

const DB = 'magadha-crop-doctor'
const STORE = 'cases'
const MAX_CASES = 30
const memory = new Map()
let dbPromise = null
let useMemory = false

function openDb() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'))
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function run(mode, work) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const req = work(t.objectStore(STORE))
    t.oncomplete = () => resolve(req ? req.result : undefined)
    t.onerror = () => reject(t.error)
    t.onabort = () => reject(t.error)
  }))
}

async function safe(idbWork, memWork) {
  if (!useMemory) {
    try { return await idbWork() } catch { useMemory = true }
  }
  return memWork()
}

export const newCaseId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export async function listCases() {
  const rows = await safe(() => run('readonly', (s) => s.getAll()), () => [...memory.values()])
  return (rows || []).sort((a, b) => b.createdAt - a.createdAt)
}

export async function saveCase(c) {
  await safe(() => run('readwrite', (s) => s.put(c)), () => { memory.set(c.id, c) })
  const all = await listCases()
  const extra = all.filter((x) => x.status !== 'queued').slice(MAX_CASES - all.filter((x) => x.status === 'queued').length)
  for (const x of extra) await removeCase(x.id)
  return c
}

export async function removeCase(id) {
  await safe(() => run('readwrite', (s) => s.delete(id)), () => { memory.delete(id) })
}
