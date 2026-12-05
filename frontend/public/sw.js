/* MAGADHA ACRELYTICS service worker: lets the app open and the Crop Doctor work with no internet.
   - Built files (/assets, images, icons): cache-first (their names change on every build, so they are safe to keep).
   - Page navigations: network first (3 s), then the saved app shell.
   - /api/* is never cached here: live data must be fresh, and photo checks are queued by the app itself. */
const VERSION = 'v2'
const CACHE = `magadha-${VERSION}`
const SHELL = ['/', '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('magadha-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

const isStatic = (url) => url.pathname.startsWith('/assets/') || url.pathname.startsWith('/images/') || url.pathname.startsWith('/icons/') || /\.(?:svg|webp|png|jpg|woff2?)$/.test(url.pathname)

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  if (req.mode === 'navigate') {
    event.respondWith(
      new Promise((resolve) => {
        const timer = setTimeout(() => caches.match('/').then((r) => r && resolve(r)), 3000)
        fetch(req).then((res) => {
          clearTimeout(timer)
          const copy = res.clone()
          if (res.ok) caches.open(CACHE).then((c) => c.put('/', copy))
          resolve(res)
        }).catch(() => { clearTimeout(timer); caches.match('/').then((r) => resolve(r || Response.error())) })
      }),
    )
    return
  }

  if (isStatic(url)) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
        return res
      })),
    )
  }
})
