// Service Worker for Steady — M3 PWA
// Strategies:
//   - App shell: precache on install
//   - Navigation: network-first → cache → app shell for root shortcuts → offline page
//   - Static assets (JS/CSS/fonts): stale-while-revalidate
//   - Images: cache-first

const CACHE_VERSION = 'steady-v2'
const CACHE_PREFIX = 'steady-'
const APP_SHELL = [
  '/',
  '/offline.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
      .catch(() => {}) // Don't fail install if some assets 404
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
        .map((key) => caches.delete(key)),
    )).then(() => self.clients.claim()),
  )
})

function fetchAndCache(request, shouldCache = (response) => response.ok) {
  return fetch(request).then((response) => {
    if (!shouldCache(response)) return response
    return caches.open(CACHE_VERSION)
      .then((cache) => cache.put(request, response.clone()))
      .catch(() => {})
      .then(() => response)
  })
}

function keepAlive(event, promise) {
  event.waitUntil(promise.then(() => undefined, () => undefined))
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  const isSameOrigin = url.origin === self.location.origin
  const isGoogleFonts = url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com'

  if (!isSameOrigin && !isGoogleFonts) return

  if (request.mode === 'navigate') {
    const network = fetchAndCache(request)
    keepAlive(event, network)
    event.respondWith(network.catch(async () => {
      const cached = await caches.match(request)
      if (cached) return cached

      // Manifest shortcuts to /?view=... should reopen the cached app shell offline.
      if (isSameOrigin && url.pathname === '/' && url.search) {
        const shell = await caches.match(`${url.origin}/`) || await caches.match('/')
        if (shell) return shell
      }
      return caches.match('/offline.html')
    }))
    return
  }

  if (isGoogleFonts) {
    const update = fetchAndCache(request)
    keepAlive(event, update)
    event.respondWith(caches.match(request).then((cached) => cached || update))
    return
  }

  if (request.destination === 'script' || request.destination === 'style' || request.destination === 'image') {
    const update = fetchAndCache(request, (response) => response.ok || response.type === 'opaque')
    keepAlive(event, update)
    event.respondWith(caches.match(request).then((cached) => cached || update))
    return
  }

  const network = fetchAndCache(request)
  keepAlive(event, network)
  event.respondWith(network.catch(() => caches.match(request)))
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
